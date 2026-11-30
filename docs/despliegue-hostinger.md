# Despliegue en Hostinger

Dominio: **www.arteyobjetos.es** (el dominio sin www redirige a www).

La web se aloja en Hostinger como *Node.js web app* y la base de datos va en Supabase (PostgreSQL), en Fráncfort. Hostinger solo ofrece MySQL en sus planes web, y la tienda necesita PostgreSQL para las reservas atómicas de piezas únicas.

## Requisitos

- Plan de Hostinger **Business** o **Cloud** (Startup, Professional, Enterprise). Los planes Premium o Single no ejecutan aplicaciones Node.js.
- Un proyecto en Supabase (sirve el plan gratuito para empezar).
- El repositorio de GitHub conectado a Hostinger.

## 1. Base de datos (Supabase)

> **Estado (30-11-2026):** el proyecto `objeta` ya existe en la organización Praetoria (plan gratuito, Fráncfort, ref `ncfmqeeolkarauewnsoh`) y tiene aplicadas las migraciones `0000_init` y `0001_enable_rls`. Empieza en el punto 1b.

1. Crea un proyecto llamado `objeta` en la región **Central EU (Frankfurt)**. Apunta la contraseña de la base de datos en tu gestor de contraseñas.
   1b. Si el proyecto lo creó Claude, nadie conoce su contraseña: ve a **Project Settings → Database → Reset database password**, genera una y guárdala en tu gestor.
2. En **Connect**, copia la cadena del **Transaction pooler** (puerto `6543`). Tiene esta forma (el host exacto, `aws-0-…` o `aws-1-…`, cópialo de Supabase):
   `postgresql://postgres.<ref>:<CONTRASEÑA>@aws-0-eu-central-1.pooler.supabase.com:6543/postgres`
   Hay que usar el pooler y no la conexión directa (`db.<ref>.supabase.co`), porque la directa es solo IPv6 y Hostinger conecta por IPv4.
3. Añade `?sslmode=require` al final de la cadena.

## 2. Migraciones y datos iniciales (GitHub)

1. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**. Crea estos tres:
   - `PROD_DATABASE_URL`: la cadena del paso anterior.
   - `SEED_ADMIN_EMAIL`: tu correo para entrar al panel.
   - `SEED_ADMIN_PASSWORD`: contraseña del panel, de 12 caracteres como mínimo.
2. En **Actions → Base de datos → Run workflow**, marca «Cargar categorías, ejes…» y ejecútalo.
   - Deja sin marcar «Incluir las piezas de demostración» si la web va a ser visible. Márcalo solo para enseñar la tienda con piezas ficticias.
3. Cada vez que un PR cambie el esquema (carpeta `drizzle/`), vuelve a lanzar el workflow sin marcar nada antes de redesplegar.

## 3. Aplicación (Hostinger hPanel)

1. **Websites → Add Website → Node.js web app → Connect GitHub**, y elige el repositorio `FarinosV44/conceptstore`, rama `main`.
2. Ajustes de build (Hostinger suele detectarlos solo):

   | Campo | Valor |
   | --- | --- |
   | Framework / Application type | `next` |
   | Node.js | 22 (o 20) |
   | Build script | `build` |
   | Output directory | `.next` |

3. **Variables de entorno.** Defínelas antes del primer despliegue, porque la portada se genera durante el build y necesita la base de datos:

   | Variable | Valor |
   | --- | --- |
   | `DATABASE_URL` | la misma cadena del pooler |
   | `NEXT_PUBLIC_SITE_URL` | `https://www.arteyobjetos.es` |
   | `SESSION_SECRET` | 48 caracteres aleatorios (`openssl rand -base64 48`) |
   | `RESERVATION_TTL_MINUTES` | `20` |
   | `ALLOW_INDEXING` | no la pongas todavía (la web queda fuera de Google) |

   Stripe se añadirá con el issue #9, siempre con claves de **test** al principio.
4. Pulsa **Deploy**.
5. **Dominio.** En la web app, en **Domains**, asigna `www.arteyobjetos.es` y `arteyobjetos.es`. Si el dominio está en Hostinger, los DNS se configuran solos; si está en otro registrador, apunta los registros que indique hPanel. El certificado SSL es automático.

## 4. Comprobaciones tras desplegar

- `https://www.arteyobjetos.es` carga la portada.
- `https://arteyobjetos.es` redirige a la versión con www.
- `https://www.arteyobjetos.es/admin` pide acceso y entra con el usuario del paso 2.
- `https://www.arteyobjetos.es/robots.txt` muestra `Disallow: /` mientras no exista `ALLOW_INDEXING=true`.

## Antes de abrir al público

No actives `ALLOW_INDEXING` ni los pagos reales hasta tener:

- catálogo real (sin piezas demo),
- textos legales revisados (issue #12),
- Stripe en modo live autorizado y verificado (issue #9),
- la marca OBJETA comprobada en OEPM/EUIPO (issue #2).

## Seguridad de la base de datos

Supabase publica el esquema `public` por su API REST a cualquiera que tenga la clave `anon` del proyecto. La migración `0001_enable_rls` activa RLS sin políticas en todas las tablas: esa API no ve nada y la app, que conecta como `postgres`, funciona igual. Toda tabla nueva debe activar RLS en su migración. El aviso «RLS Enabled No Policy» del panel de Supabase es esperado.

## Limitaciones conocidas en Hostinger

- El límite de intentos de acceso funciona en memoria. Si Hostinger arranca varios procesos, cada uno lleva su propio contador. Para el volumen actual es suficiente.
- Las imágenes subidas desde el panel (issue #6) no deben guardarse en el disco de la app, porque se pierde en cada despliegue. Irán a Supabase Storage.
