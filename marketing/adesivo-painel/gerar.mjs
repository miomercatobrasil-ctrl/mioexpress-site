// Adesivo padrão para o painel dos armários antigos: 1 logo Mio Express grande + "Como funciona".
// Uso: node marketing/adesivo-painel/gerar.mjs [largura_cm] [altura_cm]  (padrão 60×90 cm)
// Sai: adesivo-painel.pdf (vetor, para a gráfica, com 3 mm de sangria) e adesivo-painel.png (prévia)
import { createRequire } from "module";
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("/opt/node-tools/node_modules/playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const f = (p) => "file://" + join(ROOT, p);
const Wcm = +(process.argv[2] || 60), Hcm = +(process.argv[3] || 90), B = 0.3; // sangria em cm
const W = Wcm + 2 * B, H = Hcm + 2 * B;
const ic = {
  cesta: '<path d="M6 18h36l-4 20H10z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M15 18l7-10M33 18l-7-10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 25v7M24 25v7M30 25v7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  codigo: '<path d="M8 12v24M13 12v24M17 12v24M23 12v24M27 12v24M33 12v24M36 12v24M40 12v24" stroke="currentColor" stroke-width="2.6"/><path d="M4 24h40" stroke="#c0392b" stroke-width="2" opacity=".8"/>',
  pagar: '<rect x="5" y="12" width="38" height="25" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M5 19h38" stroke="currentColor" stroke-width="4"/><path d="M11 30h10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  pronto: '<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 24l6 6 11-12" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
};
const passos = [
  ["cesta", "Escolha", "os produtos que quiser"],
  ["codigo", "Passe o código", "de barras no leitor do totem"],
  ["pagar", "Pague", "com Pix ou cartão"],
  ["pronto", "Pronto!", "Sem app e sem cadastro"],
];
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:M;src:url("${f("marketing/gerador/montserrat.ttf")}");font-weight:100 900}
@page{size:${W}cm ${H}cm;margin:0}
*{box-sizing:border-box;margin:0}
html,body{width:${W}cm;height:${H}cm;font-family:M,sans-serif;color:#2b1d1a}
.p{width:${W}cm;height:${H}cm;background:#f5eee4;padding:${B + 5}cm ${B + 5}cm ${B + 4}cm;display:flex;flex-direction:column;align-items:center}
.logo{width:${Wcm * 0.72}cm;margin-top:${Hcm * 0.02}cm}
.tag{text-align:center;font-size:${Wcm * 0.028}cm;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:#b08d57;margin-top:${Hcm * 0.025}cm}
.cf{margin-top:${Hcm * 0.045}cm;width:100%;background:#7a1f2b;color:#fffdf9;border-radius:${Wcm * 0.04}cm;padding:${Wcm * 0.05}cm ${Wcm * 0.06}cm}
.cf h2{font-size:${Wcm * 0.055}cm;font-weight:800;letter-spacing:.06em;text-transform:uppercase;text-align:center;color:#e2c48f}
.st{display:grid;grid-template-columns:${Wcm * 0.13}cm 1fr;gap:${Wcm * 0.035}cm;align-items:center;margin-top:${Wcm * 0.035}cm}
.n{width:${Wcm * 0.13}cm;height:${Wcm * 0.13}cm;border-radius:50%;background:#fffdf9;color:#7a1f2b;display:grid;place-items:center;position:relative}
.n svg{width:62%;height:62%}
.n b{position:absolute;top:-6%;left:-6%;width:38%;height:38%;border-radius:50%;background:#e2c48f;color:#3b0d14;font-size:${Wcm * 0.03}cm;display:grid;place-items:center}
.st p{font-size:${Wcm * 0.03}cm;line-height:1.3;opacity:.9}
.st p strong{display:block;font-size:${Wcm * 0.045}cm;opacity:1;margin-bottom:.1em}
.ft{margin-top:auto;width:100%;display:flex;justify-content:space-between;align-items:flex-end;font-size:${Wcm * 0.028}cm;font-weight:600}
.ft small{display:block;font-weight:500;opacity:.7;font-size:.85em;margin-bottom:.2em}
</style><body><div class="p">
<img class="logo" src="${f("public/brand/logo.svg")}">
<p class="tag">Aberto 24h no seu condomínio</p>
<div class="cf"><h2>Como funciona</h2>
${passos.map(([i, t, d], k) => `<div class="st"><div class="n"><svg viewBox="0 0 48 48">${ic[i]}</svg><b>${k + 1}</b></div><p><strong>${t}</strong>${d}</p></div>`).join("")}
</div>
<div class="ft"><div><small>Dúvidas ou sugestões</small>WhatsApp (12) 99739-7730</div><div style="text-align:right"><small>Siga a gente</small>@mioexpressbrasil</div></div>
</div></body>`;
const tmp = join(HERE, ".a.html");
writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Math.round(W * 37.8), height: Math.round(H * 37.8) } });
await page.goto("file://" + tmp);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.pdf({ path: join(HERE, "adesivo-painel.pdf"), width: `${W}cm`, height: `${H}cm`, printBackground: true });
await page.screenshot({ path: join(HERE, "adesivo-painel.png") });
await browser.close();
