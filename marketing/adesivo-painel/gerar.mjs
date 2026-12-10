// Adesivo padrão para o painel dos armários antigos: 1 logo Mio Express, "Aberto 24h" em destaque e "Como funciona".
// Uso: node marketing/adesivo-painel/gerar.mjs [largura_cm] [altura_cm]  (padrão 60×90 cm)
// Largura maior que altura gera a versão horizontal (passos lado a lado).
// Sai: adesivo-painel-<vertical|horizontal>-<L>x<A>.pdf (vetor, para a gráfica, com 3 mm de sangria) e .png (prévia)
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
const HOR = Wcm > Hcm, U = Math.min(Wcm, Hcm) / 100; // U: 1% do lado menor, em cm
const NOME = `adesivo-painel-${HOR ? "horizontal" : "vertical"}-${Wcm}x${Hcm}`;
const c = (n) => `${(n * U).toFixed(3)}cm`;

const ic = {
  cesta: '<path d="M6 18h36l-4 20H10z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M15 18l7-10M33 18l-7-10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M18 25v7M24 25v7M30 25v7" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  codigo: '<path d="M6 14v-4h6M36 10h6v4M42 34v4h-6M12 38H6v-4" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M13 16v16M17 16v16M20 16v16M25 16v16M28 16v16M33 16v16M35.5 16v16" stroke="currentColor" stroke-width="2.4"/>',
  pagar: '<rect x="5" y="12" width="38" height="25" rx="4" fill="none" stroke="currentColor" stroke-width="3"/><path d="M5 19h38" stroke="currentColor" stroke-width="4"/><path d="M11 30h10" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  pronto: '<circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="3"/><path d="M16 24l6 6 11-12" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>',
};
const ZAP = '<svg viewBox="0 0 48 48" class="zap"><path d="M24 5a19 19 0 0 0-16.4 28.6L5 43l9.7-2.5A19 19 0 1 0 24 5z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M17 15.5c1-1 2.6-.9 3.1.3l1.4 3.4c.3.8 0 1.6-.6 2.1l-1 .9c1.2 2.6 3.2 4.6 5.8 5.8l.9-1c.5-.6 1.4-.9 2.1-.6l3.4 1.4c1.2.5 1.3 2.1.3 3.1l-1.2 1.2c-1.5 1.5-4.4 1.2-8-1.3a24 24 0 0 1-6.8-6.8c-2.5-3.6-2.8-6.5-1.3-8z" fill="currentColor"/></svg>';
// [ícone, título, texto na vertical, texto na horizontal (sempre 2 linhas, para os 4 passos ficarem iguais)]
const passos = [
  ["cesta", "Escolha", "os produtos que quiser", "os produtos<br>que quiser"],
  ["codigo", "Escaneie", "o código de barras no totem", "o código de<br>barras no totem"],
  ["pagar", "Pague", "com Pix ou cartão", "com Pix<br>ou cartão"],
  ["pronto", "Pronto!", "compra concluída", "compra<br>concluída"],
];
const passo = ([i, t, d, dh], k) => `<div class="st"><div class="n"><svg viewBox="0 0 48 48">${ic[i]}</svg><b>${k + 1}</b></div>${HOR ? "" : '<span class="vl"></span>'}<p><strong>${t}</strong>${HOR ? dh : d}</p></div>`;
const tituloCF = `<div class="cfh"><span></span><h2>Como funciona</h2><span></span></div>`;
const rodape = `<div class="ft"><div><small>Dúvidas ou sugestões</small><p>${ZAP}WhatsApp (12) 99739-7730</p></div><span class="vd"></span><div class="r"><small>Siga a gente</small><p>@mioexpressbrasil</p></div></div>`;

const css = `
@font-face{font-family:M;src:url("${f("marketing/gerador/montserrat.ttf")}");font-weight:100 900}
@page{size:${W}cm ${H}cm;margin:0}
*{box-sizing:border-box;margin:0}
html,body{width:${W}cm;height:${H}cm;font-family:M,sans-serif;color:#2b1d1a}
.p{width:${W}cm;height:${H}cm;background:#f5eee4;padding:${B + 6 * U}cm ${B + 7 * U}cm;display:flex;flex-direction:column;align-items:center}
.gold{background:#c9a86c}
h2{font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#e2c48f;white-space:nowrap}
.cf{width:100%;background:#7a1f2b;color:#fffdf9;border-radius:${c(5)}}
.cfh{display:flex;align-items:center;gap:${c(3)}}
.cfh span{flex:1;height:${c(0.35)};background:#c9a86c;opacity:.8}
.n{flex:none;border-radius:50%;background:#fffdf9;color:#7a1f2b;display:grid;place-items:center;position:relative}
.n svg{width:58%;height:58%}
.n b{position:absolute;top:-6%;left:-8%;width:36%;height:36%;border-radius:50%;background:#e2c48f;color:#3b0d14;display:grid;place-items:center;font-weight:800}
.st p strong{display:block;font-weight:700;margin-bottom:.12em}
.st p{line-height:1.3;color:#f3e6dc}
.pill{border:${c(0.35)} solid #c9a86c;border-radius:999px;color:#7a1f2b;font-weight:800;letter-spacing:.08em;text-transform:uppercase;white-space:nowrap}
.ft{width:100%;margin-top:auto;display:flex;align-items:center;border-top:${c(0.3)} solid #c9a86c;padding-top:${c(3)}}
.ft>div{flex:1}.ft .r{text-align:right}
.ft small{display:block;font-size:${c(2.6)};color:#5a4a43;margin-bottom:.25em}
.ft p{font-size:${c(HOR ? 3.3 : 3)};font-weight:700;color:#7a1f2b;display:flex;align-items:center;gap:.35em;white-space:nowrap}
.ft .r p{justify-content:flex-end}
.ft .zap{width:1.2em;height:1.2em;color:#7a1f2b}
.vd{width:${c(0.3)};align-self:stretch;background:#c9a86c;margin:0 ${c(3)}}
${HOR ? `
.top{width:100%;display:flex;align-items:center;justify-content:space-between}
.logo{width:${c(50)}}
.top .vd{height:${c(12)};align-self:center}
.a24{text-align:center}
.a24 strong{display:block;font-size:${c(9)};font-weight:800;color:#7a1f2b;letter-spacing:-.01em;line-height:1}
.a24 span{display:block;font-size:${c(3.2)};letter-spacing:.14em;color:#3b2a24;margin-top:.35em}
.cf{margin-top:${c(4)};padding:${c(3)} ${c(5)} ${c(3.5)}}
h2{font-size:${c(4.4)}}
.steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));margin-top:${c(3)}}
.st{display:flex;flex-direction:column;align-items:center;text-align:center;gap:${c(2)};padding:0 ${c(1.5)}}
.st+.st{border-left:${c(0.3)} solid rgba(201,168,108,.7)}
.n{width:${c(12.5)};height:${c(12.5)}}.n b{font-size:${c(3)}}
.st p{font-size:${c(3)}}.st p strong{font-size:${c(4.4)};color:#fffdf9}
.pr{width:100%;display:flex;align-items:center;gap:${c(3)};margin-top:${c(3.5)}}
.pr span{flex:1;height:${c(0.3)};background:#c9a86c}
.pill{font-size:${c(3.5)};padding:${c(1.4)} ${c(5)}}
.ft{border-top:0;padding-top:${c(2)}}
` : `
.top{width:100%;display:flex;align-items:center;gap:${c(4)}}
.top>span{flex:1;height:${c(0.3)};background:#c9a86c}
.logo{width:${c(56)}}
.a24{text-align:center;margin-top:${c(3)}}
.a24 strong{display:block;font-size:${c(10.5)};font-weight:800;color:#7a1f2b;letter-spacing:-.01em;line-height:1}
.a24 span{display:block;font-size:${c(3.8)};letter-spacing:.16em;color:#3b2a24;margin-top:.4em}
.cf{margin-top:${c(4)};padding:${c(3.5)} ${c(6)} ${c(2)}}
h2{font-size:${c(4.8)}}
.st{display:flex;align-items:center;gap:${c(3.5)};padding:${c(1.8)} 0}
.st+.st{border-top:${c(0.3)} solid rgba(201,168,108,.6)}
.n{width:${c(12)};height:${c(12)}}.n b{font-size:${c(3.2)}}
.vl{width:${c(0.3)};align-self:stretch;margin:${c(2)} 0;background:#c9a86c;opacity:.8}
.st p{font-size:${c(3.6)};white-space:nowrap}.st p strong{font-size:${c(5.8)};color:#fffdf9}
.pr{margin-top:${c(3.5)};display:flex;justify-content:center;width:100%}
.p{padding-top:${B + 4.5 * U}cm;padding-bottom:${B + 4.5 * U}cm}
.ft{padding-top:${c(2.5)}}
.pill{font-size:${c(4.2)};padding:${c(1.8)} ${c(7)}}
`}`;

const logo = `<img class="logo" src="${f("public/brand/logo.svg")}">`;
const a24 = `<div class="a24"><strong>ABERTO 24H</strong><span>NO SEU CONDOMÍNIO</span></div>`;
const pill = `<div class="pill">Sem app &nbsp;•&nbsp; Sem cadastro</div>`;
const corpo = HOR
  ? `<div class="top">${logo}<span class="vd"></span>${a24}</div>
     <div class="cf">${tituloCF}<div class="steps">${passos.map(passo).join("")}</div></div>
     <div class="pr"><span></span>${pill}<span></span></div>${rodape}`
  : `<div class="top"><span></span>${logo}<span></span></div>${a24}
     <div class="cf">${tituloCF}${passos.map(passo).join("")}</div>
     <div class="pr">${pill}</div>${rodape}`;
const html = `<!doctype html><meta charset="utf-8"><style>${css}</style><body><div class="p">${corpo}</div></body>`;
const tmp = join(HERE, ".a.html");
writeFileSync(tmp, html);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Math.round(W * 37.8), height: Math.round(H * 37.8) } });
await page.goto("file://" + tmp);
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(300);
await page.pdf({ path: join(HERE, NOME + ".pdf"), width: `${W}cm`, height: `${H}cm`, printBackground: true });
await page.screenshot({ path: join(HERE, NOME + ".png") });
await browser.close();
