// Cartão de Natal para os síndicos (vai na sacola bordô com a cesta). 10×15 cm a 300 dpi.
// Uso: node marketing/natal/cartao.mjs → marketing/natal/cartao-sindico.png (frente) e cartao-sindico-verso.png
import { createRequire } from "module";
import { writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
const require = createRequire(import.meta.url);
const { chromium } = require("/opt/node-tools/node_modules/playwright");
const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const f = (p) => "file://" + join(ROOT, p);
const W = 1181, H = 1772;
const CSS = `@font-face{font-family:M;src:url("${f("marketing/gerador/montserrat.ttf")}");font-weight:100 900}
*{box-sizing:border-box;margin:0}body{width:${W}px;height:${H}px;font-family:M,sans-serif;overflow:hidden}
.c{position:relative;width:${W}px;height:${H}px;padding:150px 120px;display:flex;flex-direction:column}`;
const estrela = (x, y, s, o = 1) => `<svg style="position:absolute;left:${x}px;top:${y}px;opacity:${o}" width="${s}" height="${s}" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#e2c48f"/></svg>`;
const frente = `<div class="c" style="background:radial-gradient(ellipse 90% 60% at 50% 38%,#8a2433 0%,#7a1f2b 45%,#3b0d14 100%);color:#fffdf9;align-items:center;text-align:center">
  ${estrela(170, 230, 46, .9)}${estrela(960, 330, 34, .7)}${estrela(250, 760, 26, .6)}${estrela(900, 900, 40, .8)}${estrela(560, 150, 22, .6)}
  <p style="margin-top:320px;font-size:46px;font-weight:700;letter-spacing:.3em;color:#e2c48f">FELIZ</p>
  <p style="font-size:190px;font-weight:800;line-height:1;letter-spacing:-.03em;margin-top:10px">Natal</p>
  <div style="width:120px;height:3px;background:#e2c48f;margin:70px 0"></div>
  <p style="font-size:44px;font-weight:500;line-height:1.45;max-width:820px">Obrigado por cuidar,<br>todos os dias, do lugar<br>onde tanta gente mora.</p>
  <img src="${f("public/brand/logo-white.svg")}" style="height:96px;margin-top:auto">
</div>`;
const verso = `<div class="c" style="background:#f5eee4;color:#2b1d1a">
  <p style="font-size:34px;font-weight:700;letter-spacing:.2em;color:#7a1f2b">PARA</p>
  <div style="border-bottom:3px solid #b08d57;height:90px;margin-top:10px"></div>
  <p style="font-size:44px;line-height:1.5;font-weight:500;margin-top:110px">Neste fim de ano, queremos agradecer pela parceria e pela confiança em ter a Mio no seu condomínio.</p>
  <p style="font-size:44px;line-height:1.5;font-weight:500;margin-top:44px">Que 2027 venha com muita saúde, tranquilidade e reuniões de condomínio curtas. 😄</p>
  <p style="font-size:44px;line-height:1.5;font-weight:700;margin-top:44px;color:#7a1f2b">Boas festas!</p>
  <div style="margin-top:auto;display:flex;align-items:flex-end;justify-content:space-between">
    <div><p style="font-size:34px;font-weight:600">Equipe Mio Express</p><p style="font-size:30px;font-weight:500;opacity:.7;margin-top:8px">WhatsApp (12) 99739-7730</p></div>
    <img src="${f("public/brand/logo.svg")}" style="height:80px">
  </div>
</div>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
for (const [n, html] of [["cartao-sindico", frente], ["cartao-sindico-verso", verso]]) {
  const tmp = join(HERE, ".c.html");
  writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${html}</body>`);
  await page.goto("file://" + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(HERE, `${n}.png`) });
}
await browser.close();
