// Cartão de Natal para os síndicos (vai na sacola bordô com a cesta). 10×15 cm a 300 dpi.
// Uso: node marketing/natal/cartao.mjs → marketing/natal/cartao-sindico.png (frente) e cartao-sindico-verso.png, mais cartao-sindico-grafica.pdf (2 páginas com sangria)
import { createRequire } from "module";
import { writeFileSync, unlinkSync } from "fs";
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
  <div style="position:absolute;inset:60px;border:3px solid rgba(226,196,143,.75);border-radius:28px;pointer-events:none"></div>${estrela(200, 300, 46, .9)}${estrela(150, 400, 26, .7)}${estrela(900, 1360, 26, .6)}${estrela(960, 1250, 40, .8)}
  <img src="${f("assets/source/natal/laco.png")}" style="position:absolute;right:-40px;top:-40px;width:640px">
  <img src="${f("assets/source/natal/pinheiro.png")}" style="position:absolute;left:-30px;bottom:-30px;width:560px">
  <p style="margin-top:260px;font-size:62px;font-weight:700;letter-spacing:.3em;color:#e2c48f">FELIZ</p>
  <p style="font-size:250px;font-weight:800;line-height:1;letter-spacing:-.03em;margin-top:10px">Natal</p>
  <div style="width:120px;height:3px;background:#e2c48f;margin:70px 0"></div>
  <p style="font-size:56px;font-weight:500;line-height:1.4;max-width:940px">Obrigado por cuidar,<br>todos os dias, do lugar<br>que tanta gente<br>chama de lar.</p>
  <img src="${f("public/brand/logo-white.svg")}" style="height:96px;margin-top:auto;margin-bottom:40px">
</div>`;
const verso = `<div class="c" style="background:#f7f1e8;color:#2b1d1a;padding:170px 150px 160px">
  <div style="position:absolute;inset:60px;border:3px solid #c9a86c;border-radius:28px;pointer-events:none"></div>
  <div style="display:flex;align-items:flex-end;gap:28px"><p style="font-size:38px;font-weight:700;letter-spacing:.2em;color:#7a1f2b">PARA</p><div style="flex:1;border-bottom:3px solid #c9a86c;margin-bottom:10px"></div></div>
  <p style="font-size:52px;line-height:1.45;font-weight:500;margin-top:110px;color:#3b1d1a">Neste fim de ano, queremos agradecer pela parceria e pela confiança em ter a Mio no seu condomínio.</p>
  <p style="font-size:52px;line-height:1.45;font-weight:500;margin-top:44px;color:#3b1d1a">Que 2027 venha com muita saúde, tranquilidade e muitos bons momentos em comunidade.</p>
  <p style="font-size:66px;line-height:1.3;font-weight:800;margin-top:56px;color:#7a1f2b">Boas festas!</p>
  <div style="display:flex;align-items:center;gap:30px;margin-top:70px"><span style="flex:1;height:3px;background:#c9a86c"></span>
    <svg width="64" height="76" viewBox="0 0 32 38"><path d="M16 2l6 9h-3.5l6 9h-3.5l7 10H4l7-10H7.5l6-9H10z" fill="none" stroke="#b08d57" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 30v6" stroke="#b08d57" stroke-width="1.6"/></svg>
    <span style="flex:1;height:3px;background:#c9a86c"></span></div>
  <div style="margin-top:auto;display:flex;align-items:center;justify-content:center;gap:44px">
    <p style="font-size:42px;font-weight:700;color:#7a1f2b">Equipe Mio Express</p>
    <span style="width:3px;height:90px;background:#c9a86c"></span>
    <img src="${f("public/brand/logo.svg")}" style="height:84px">
  </div>
</div>`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H } });
// verso-branco: mesmo verso sem o fundo bege, para imprimir no lado fosco do papel fotográfico (gasta menos tinta)
for (const [n, html] of [["cartao-sindico", frente], ["cartao-sindico-verso", verso], ["cartao-sindico-verso-branco", verso.replace("background:#f7f1e8", "background:#fff")]]) {
  const tmp = join(HERE, ".c.html");
  writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${html}</body>`);
  await page.goto("file://" + tmp);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(150);
  await page.screenshot({ path: join(HERE, `${n}.png`) });
}
// PDF para a gráfica: 10×15 cm + 3 mm de sangria em cada lado (10,6×15,6 cm), 2 páginas (frente e verso), texto vetorial.
const B = 35; // 3 mm a 300 dpi
const FUNDO = { "cartao-sindico": "radial-gradient(ellipse 90% 60% at 50% 38%,#8a2433 0%,#7a1f2b 45%,#3b0d14 100%)", "cartao-sindico-verso": "#f7f1e8" };
const paginas = [["cartao-sindico", frente], ["cartao-sindico-verso", verso]].map(([n, html]) =>
  `<div class="pg" style="background:${FUNDO[n]}"><div style="position:absolute;left:${B}px;top:${B}px">${html}</div></div>`).join("");
const tmp = join(HERE, ".c.html");
writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>${CSS}
@page{size:106mm 156mm;margin:0}html,body{width:auto;height:auto;overflow:visible}body{zoom:${96 / 300}}
.pg{position:relative;width:${W + 2 * B}px;height:${H + 2 * B}px;overflow:hidden;break-after:page}.pg .c{background:none!important}</style><body>${paginas}</body>`);
await page.goto("file://" + tmp);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.pdf({ path: join(HERE, "cartao-sindico-grafica.pdf"), width: "106mm", height: "156mm", printBackground: true, preferCSSPageSize: true });
unlinkSync(tmp);
await browser.close();
