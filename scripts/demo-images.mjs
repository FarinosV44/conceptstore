// Genera ilustraciones vectoriales para las piezas de demostración.
// Son dibujos abstractos propios, no fotografías: la UI las rotula como demo.
import { writeFileSync, mkdirSync } from "node:fs";

const out = "public/demo";
mkdirSync(out, { recursive: true });

const shapes = {
  vasija: `<path d="M330 260c-40 40-70 110-70 200 0 120 60 210 140 210s140-90 140-210c0-90-30-160-70-200v-60h-140z" fill="#2433D6"/><rect x="320" y="180" width="160" height="30" fill="#000"/>`,
  silla: `<rect x="270" y="220" width="40" height="420" fill="#000"/><rect x="270" y="420" width="260" height="40" fill="#D9A521"/><rect x="490" y="440" width="40" height="200" fill="#000"/><rect x="270" y="220" width="200" height="40" fill="#000"/>`,
  lampara: `<path d="M300 200h200l60 160H240z" fill="#D9A521"/><rect x="390" y="360" width="20" height="260" fill="#000"/><ellipse cx="400" cy="630" rx="110" ry="22" fill="#000"/>`,
  lienzo: `<rect x="230" y="170" width="340" height="460" fill="#fff" stroke="#000" stroke-width="10"/><circle cx="360" cy="340" r="90" fill="#2433D6"/><rect x="300" y="450" width="200" height="110" fill="#D9A521"/>`,
  escultura: `<circle cx="400" cy="250" r="70" fill="#000"/><path d="M330 330h140l40 290H290z" fill="#8C877C"/><rect x="270" y="620" width="260" height="30" fill="#000"/>`,
  libro: `<rect x="250" y="230" width="300" height="380" fill="#2433D6"/><rect x="250" y="230" width="30" height="380" fill="#000"/><rect x="320" y="300" width="180" height="16" fill="#F1EEE6"/><rect x="320" y="330" width="120" height="16" fill="#F1EEE6"/>`,
  cuenco: `<path d="M240 400h320c0 110-70 180-160 180s-160-70-160-180z" fill="#8C877C"/><rect x="340" y="580" width="120" height="24" fill="#000"/>`,
  espejo: `<ellipse cx="400" cy="400" rx="150" ry="220" fill="none" stroke="#000" stroke-width="22"/><ellipse cx="400" cy="400" rx="118" ry="188" fill="#D9D5CA"/><path d="M330 300l60-50" stroke="#fff" stroke-width="10"/>`,
};

const bgs = ["#E4E0D5", "#DCD8CC", "#EAE6DC", "#D7D3C6"];
let i = 0;
for (const [name, body] of Object.entries(shapes)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000"><rect width="800" height="1000" fill="${bgs[i++ % bgs.length]}"/>${body}<rect y="760" width="800" height="240" fill="rgba(0,0,0,0.04)"/></svg>`;
  writeFileSync(`${out}/${name}.svg`, svg);
}
console.log("demo images:", Object.keys(shapes).length);
