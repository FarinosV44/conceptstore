"""Montajes arquitectónicos con las fotos reales de las piezas.
No se altera la pieza: solo se recorta, se endereza y se corrige el blanco.
No se añaden referencias de escala (banco, persona) porque faltan las medidas.
"""
import cv2
import numpy as np
from PIL import Image, ImageFilter

rng = np.random.default_rng(7)
OUT = "/home/claude/work/out"


def noise(h, w, amount, blur=0):
    n = rng.normal(0, amount, (h, w)).astype(np.float32)
    if blur:
        n = cv2.GaussianBlur(n, (0, 0), blur)
    return n


def vgrad(h, w, top, bottom):
    t = np.linspace(0, 1, h, dtype=np.float32)[:, None, None]
    return (np.array(top, np.float32) * (1 - t) + np.array(bottom, np.float32) * t) * np.ones((1, w, 1), np.float32)


def radial(h, w, cx, cy, rx, ry):
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
    return np.exp(-d)[..., None]


def to_img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def white_balance(img, box):
    a = np.asarray(img).astype(np.float32)
    x0, y0, x1, y1 = box
    ref = a[y0:y1, x0:x1].reshape(-1, 3).mean(0)
    target = np.array([238, 235, 228], np.float32)  # paspartú blanco roto
    a = a * (target / ref)
    return to_img(a)


def soft_shadow(size, rect, blur, alpha):
    w, h = size
    m = Image.new("L", (w, h), 0)
    from PIL import ImageDraw

    ImageDraw.Draw(m).rectangle(rect, fill=int(255 * alpha))
    return m.filter(ImageFilter.GaussianBlur(blur))


def gallery(art, W, H, art_h_ratio, cx_ratio, floor_ratio, name):
    floor_y = int(H * (1 - floor_ratio))
    wall = vgrad(floor_y, W, (236, 232, 225), (222, 217, 209))
    wall += noise(floor_y, W, 3.0, 1.2)[..., None]
    # bañador de luz desde el techo sobre la obra
    cx = W * cx_ratio
    wall += 26 * radial(floor_y, W, cx, floor_y * 0.18, W * 0.22, floor_y * 0.55)
    wall -= 30 * (1 - radial(floor_y, W, cx, floor_y * 0.45, W * 0.75, floor_y * 0.95))
    floor = vgrad(H - floor_y, W, (150, 146, 140), (112, 108, 103))
    floor += noise(H - floor_y, W, 6.0, 2.5)[..., None]
    floor += noise(H - floor_y, W, 2.0)[..., None]
    # vano a la izquierda con luz natural: da escala arquitectónica sin escala de la obra
    vx0, vx1 = int(W * 0.05), int(W * 0.17)
    vy0 = int(floor_y * 0.12)
    wall[vy0:, vx0:vx1] = vgrad(floor_y - vy0, vx1 - vx0, (250, 249, 246), (232, 230, 226))
    wall[vy0:, vx1 - 14 : vx1] *= 0.80  # canto del muro en sombra
    wall[vy0 : vy0 + 10, vx0:vx1] *= 0.85
    floor += 46 * radial(H - floor_y, W, (vx0 + vx1) / 2 + W * 0.06, 0, W * 0.12, (H - floor_y) * 0.9)
    canvas = np.concatenate([wall, floor], 0)
    # junta muro-suelo: sombra de rodapié retranqueado
    canvas[floor_y - 6 : floor_y, :] *= 0.72
    canvas[floor_y : floor_y + 40, :] *= np.linspace(0.8, 1.0, 40, dtype=np.float32)[:, None, None]
    img = to_img(canvas).convert("RGBA")

    ah = int(H * art_h_ratio)
    aw = int(art.width * ah / art.height)
    a = art.resize((aw, ah), Image.LANCZOS).convert("RGBA")
    ax = int(cx - aw / 2)
    ay = int(floor_y * 0.52 - ah / 2)
    sh = soft_shadow((W, H), (ax + 14, ay + 26, ax + aw + 18, ay + ah + 34), 28, 0.42)
    dark = Image.new("RGBA", (W, H), (40, 34, 28, 255))
    img = Image.composite(dark, img, sh)
    # reflejo suave en el hormigón pulido
    refl = a.transpose(Image.FLIP_TOP_BOTTOM).filter(ImageFilter.GaussianBlur(24))
    rh = min(ah, H - floor_y)
    refl = refl.crop((0, 0, aw, rh))
    fade = np.linspace(0.09, 0, rh, dtype=np.float32)[:, None] * np.ones((1, aw), np.float32)
    refl.putalpha(Image.fromarray((fade * 255).astype(np.uint8)))
    img.alpha_composite(refl, (ax, floor_y + 4))
    img.alpha_composite(a, (ax, ay))
    img.convert("RGB").save(f"{OUT}/{name}.jpg", quality=90, optimize=True, progressive=True)


def plinth(obj, W, H, obj_h_ratio, cx_ratio, name, warm=True):
    # muro de hormigón encofrado con tablas, luz rasante desde arriba a la izquierda
    wall = vgrad(H, W, (156, 150, 142), (118, 113, 106))
    boards = np.zeros((H, W), np.float32)
    step = int(H / 9)
    for y in range(0, H, step):
        boards[y : y + 3, :] -= 10
        boards[y : y + step, :] += rng.normal(0, 3)
    wall += boards[..., None]
    wall += noise(H, W, 7.0, 1.6)[..., None] + noise(H, W, 9.0, 12)[..., None]
    cx = W * cx_ratio
    wall += 40 * radial(H, W, cx - W * 0.08, -H * 0.05, W * 0.35, H * 0.75)
    wall -= 35 * (1 - radial(H, W, cx, H * 0.4, W * 0.7, H * 0.9))
    if warm:
        wall *= np.array([1.04, 1.0, 0.94], np.float32)
    img = to_img(wall).convert("RGBA")

    # peana: bloque de hormigón liso, algo más ancho que la pieza
    _oh = int(H * obj_h_ratio)
    _ow = int(obj.width * _oh / obj.height)
    pw, ph = max(int(W * 0.34), int(_ow * 1.22)), int(H * 0.30)
    px, py = int(cx - pw / 2), H - ph
    top_h = int(ph * 0.08)
    block = vgrad(ph, pw, (150, 145, 137), (112, 107, 100)) + noise(ph, pw, 5.0, 1.0)[..., None] + noise(ph, pw, 6.0, 8)[..., None]
    block[:top_h] = vgrad(top_h, pw, (184, 179, 170), (170, 165, 157))
    block[:, :6] *= 1.06
    block[:, -10:] *= 0.86
    sh = soft_shadow((W, H), (px + 30, py + 10, px + pw + 70, H), 40, 0.45)
    img = Image.composite(Image.new("RGBA", (W, H), (30, 26, 22, 255)), img, sh)
    img.alpha_composite(to_img(block).convert("RGBA"), (px, py))

    # pieza recortada sobre la peana
    oh = int(H * obj_h_ratio)
    ow = int(obj.width * oh / obj.height)
    o = obj.resize((ow, oh), Image.LANCZOS)
    ox, oy = int(cx - ow / 2), py + top_h // 2 - oh
    alpha = np.asarray(o.split()[-1]).astype(np.float32) / 255
    # sombra sobre el muro, desplazada a la derecha (luz desde arriba a la izquierda)
    m = Image.new("L", (W, H), 0)
    m.paste(Image.fromarray((alpha * 255 * 0.30).astype(np.uint8)), (ox + int(ow * 0.16), oy + int(oh * 0.04)))
    m = m.filter(ImageFilter.GaussianBlur(26))
    img = Image.composite(Image.new("RGBA", (W, H), (28, 23, 18, 255)), img, m)
    contact = soft_shadow((W, H), (ox + 10, py - 6, ox + ow - 10, py + top_h), 10, 0.55)
    img = Image.composite(Image.new("RGBA", (W, H), (20, 16, 12, 255)), img, contact)
    img.alpha_composite(o, (ox, oy))
    img.convert("RGB").save(f"{OUT}/{name}.jpg", quality=90, optimize=True, progressive=True)


if __name__ == "__main__":
    import os

    os.makedirs(OUT, exist_ok=True)
    frame = Image.open("/home/claude/work/genoves_frame.jpg").convert("RGB")
    frame = white_balance(frame, (40, 600, 160, 1400))
    frame.save(f"{OUT}/genoves-obra.jpg", quality=92)
    gallery(frame, 2400, 1500, 0.58, 0.62, 0.22, "genoves-sala")
    gallery(frame, 1600, 2000, 0.56, 0.5, 0.24, "genoves-sala-vertical")

    cut = Image.open("/home/claude/work/cestita_cut.png")
    bbox = cut.split()[-1].point(lambda v: 255 if v > 60 else 0).getbbox()
    cut = cut.crop(bbox)
    plinth(cut, 2400, 1500, 0.62, 0.62, "cestita-phaidon-peana")
    plinth(cut, 1600, 2000, 0.52, 0.5, "cestita-phaidon-peana-vertical")
    print("ok", bbox)
