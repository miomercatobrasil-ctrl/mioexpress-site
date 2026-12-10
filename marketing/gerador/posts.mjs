// Gera as artes do Instagram da Mio (1080×1350, feed 4:5) a partir de HTML.
// Uso: node marketing/gerador/posts.mjs [id-do-post]   → PNGs em marketing/posts/<id>/
// Para um post novo: copie um item de POSTS e troque textos/fotos.
import { createRequire } from "module";
import { mkdirSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

const require = createRequire(import.meta.url);
const { chromium } = require("/opt/node-tools/node_modules/playwright");

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, "..", "..");
const OUT = join(ROOT, "marketing", "posts");
const f = (p) => "file://" + join(ROOT, p);
const FOTO = (n) => f(`assets/source/fotos/${n}.jpg`);
const R3D = (n) => f(`marketing/fotos-3d/${n}.png`);
const PROD = (n) => f(`assets/source/produtos/crop_${n}.png`);
const HW = (n) => f(`assets/source/halloween/${n}.webp`);
const LIFE = (n) => f(`assets/source/lifestyle/${n}.png`);
const KIT = f("marketing/posts/12-concurso-churrasco/kit.jpg");
// vencedor do concurso: VENCEDOR="@perfil" FRASE="trecho do comentário" node marketing/gerador/posts.mjs 13
const VENCEDOR = process.env.VENCEDOR || "@vencedor";
const FRASE = process.env.FRASE || "Trecho do comentário vencedor aqui.";
const BF_PCT = process.env.BF_PCT || "10";
const BF_CUPOM = process.env.BF_CUPOM || "MIOBLACK10";
const BF_MIN = process.env.BF_MIN || "40"; // compra mínima para o cupom (decisão dos sócios, 26/11)
const LOGO = f("public/brand/logo.svg");
const LOGO_W = f("public/brand/logo-white.svg");

const CSS = `
@font-face { font-family: M; src: url("${f("marketing/gerador/montserrat.ttf")}"); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; }
body { width: 1080px; height: 1350px; font-family: M, sans-serif; color: #2b1d1a; overflow: hidden; }
.s { position: relative; width: 1080px; height: 1350px; padding: 90px 84px; display: flex; flex-direction: column; overflow: hidden; }
.bege { background: #f5eee4; } .vinho { background: #7a1f2b; color: #fffdf9; } .escuro { background: #3b0d14; color: #fffdf9; }
.foto { position: absolute; inset: 0; background-size: cover; background-position: center; }
.foto::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(43,29,26,.05) 30%, rgba(43,29,26,.82) 100%); }
.foto.escura::after { background: linear-gradient(180deg, rgba(43,29,26,0) 15%, rgba(43,29,26,.7) 45%, rgba(43,29,26,.95) 100%); }
.foto.topo::after { background: linear-gradient(180deg, rgba(43,29,26,.75) 0%, rgba(43,29,26,.1) 45%, rgba(43,29,26,.85) 100%); }
.z { position: relative; z-index: 1; }
.eyebrow { font-size: 26px; font-weight: 700; letter-spacing: .2em; text-transform: uppercase; color: #b08d57; }
.ft ~ .z .eyebrow, .ft2 ~ .z .eyebrow { text-shadow: 0 2px 12px rgba(0,0,0,.6); }
.pill { display: inline-block; align-self: flex-start; padding: 12px 24px; border-radius: 99px; background: #7a1f2b; color: #fffdf9; font-size: 24px; font-weight: 700; letter-spacing: .16em; text-transform: uppercase; }
h1 { font-size: 104px; line-height: .98; font-weight: 700; letter-spacing: -.035em; }
h2 { font-size: 76px; line-height: 1.02; font-weight: 700; letter-spacing: -.03em; }
h1 em, h2 em { font-style: normal; color: #b08d57; }
.bege h1 em, .bege h2 em { color: #7a1f2b; }
p.lead { font-size: 38px; line-height: 1.35; font-weight: 500; opacity: .88; }
.mt-a { margin-top: auto; } .mt1 { margin-top: 28px; } .mt2 { margin-top: 48px; } .mt3 { margin-top: 72px; }
.rodape { position: absolute; left: 84px; right: 84px; bottom: 64px; display: flex; align-items: center; justify-content: space-between; z-index: 2; font-size: 26px; font-weight: 600; }
.rodape img { height: 64px; }
.arraste { font-size: 26px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
.lista { list-style: none; padding: 0; display: grid; gap: 30px; }
.lista li { display: flex; gap: 28px; align-items: flex-start; font-size: 40px; line-height: 1.25; font-weight: 600; }
.lista li small { display: block; font-size: 30px; font-weight: 500; opacity: .75; margin-top: 6px; }
.check { flex: none; width: 58px; height: 58px; border-radius: 50%; background: #7a1f2b; color: #fffdf9; display: grid; place-items: center; font-size: 30px; font-weight: 700; margin-top: -4px; }
.vinho .check, .escuro .check { background: #b08d57; color: #3b0d14; }
.num { font-size: 150px; font-weight: 700; line-height: 1; letter-spacing: -.04em; color: #b08d57; }
.bege .num { color: #7a1f2b; }
.card { background: #fffdf9; border-radius: 36px; padding: 44px 48px; box-shadow: 0 20px 50px rgba(43,29,26,.08); }
.q { font-size: 30px; font-weight: 700; color: #7a1f2b; letter-spacing: .14em; text-transform: uppercase; }
.produtos { position: absolute; display: flex; align-items: flex-end; gap: 0; }
.produtos img { filter: drop-shadow(0 24px 30px rgba(43,29,26,.28)); }
.passo { display: flex; gap: 34px; align-items: center; }
.passo b { flex: none; width: 120px; height: 120px; border-radius: 50%; background: #b08d57; color: #3b0d14; font-size: 60px; display: grid; place-items: center; }
.tag { position: absolute; top: 84px; right: 84px; z-index: 2; font-size: 24px; font-weight: 700; letter-spacing: .12em; opacity: .8; }
.ft { position: absolute; inset: 0; background-size: cover; }
.ft::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(59,13,20,.97) 0%, rgba(59,13,20,.9) 30%, rgba(59,13,20,.25) 52%, rgba(59,13,20,0) 66%, rgba(59,13,20,.75) 100%); }
.ft2 { position: absolute; left: 0; right: 0; bottom: 0; height: 760px; background-size: cover; }
.ft2::after { content: ""; position: absolute; inset: 0; background: linear-gradient(180deg, #3b0d14 0%, rgba(59,13,20,0) 28%, rgba(59,13,20,0) 70%, rgba(59,13,20,.85) 100%); }
.ft.life::after { background: linear-gradient(180deg, rgba(59,13,20,.85) 0%, rgba(59,13,20,.55) 22%, rgba(59,13,20,0) 38%, rgba(59,13,20,0) 78%, rgba(59,13,20,.7) 100%); }
.ft.life ~ .z h1, .ft.life ~ .z .eyebrow { text-shadow: 0 2px 18px rgba(30,6,10,.85), 0 0 4px rgba(30,6,10,.5); }
.ft.baixo::after { background: linear-gradient(180deg, rgba(59,13,20,.5) 0%, rgba(59,13,20,0) 18%, rgba(59,13,20,0) 32%, rgba(59,13,20,.88) 52%, rgba(59,13,20,.97) 70%, #3b0d14 100%); }
`;

const rodape = (claro = true, extra = "@mioexpressbrasil") => `<div class="rodape"><img src="${claro ? LOGO_W : LOGO}"><span>${extra}</span></div>`;
const tag = (i, n) => `<div class="tag">${i}/${n}</div>`;


// roda de itens (estilo "weapon wheel" de jogo) com os produtos reais; destaque no índice 0 (topo)
const WHEEL_ITENS = [
  ["pizza_calabresa", "Pizza Sadia", "+100 vida", 170],
  ["arm_doritos", "Doritos", "munição extra", 175],
  ["arm_cupnoodles", "Cup Noodles", "missão da madrugada", 150],
  ["heineken_lata", "Heineken", "modo relax", 175],
  ["arm_mms_chocolate", "M&M's", "power-up", 165],
  ["arm_pringles", "Pringles", "estoque infinito", 175],
];
const GTA_CAPA = process.env.GTA_CAPA || "assets/source/gta/capa.webp";
function wheel(cx = 540, cy = 700, R = 380, r = 160) {
  const n = WHEEL_ITENS.length, gap = 0.035, pt = (a, rr) => [cx + rr * Math.sin(a), cy - rr * Math.cos(a)];
  let svg = "", imgs = "";
  WHEEL_ITENS.forEach(([img], i) => {
    const a0 = (i - 0.5) * (2 * Math.PI / n) + gap, a1 = (i + 0.5) * (2 * Math.PI / n) - gap;
    const [x0, y0] = pt(a0, R), [x1, y1] = pt(a1, R), [x2, y2] = pt(a1, r), [x3, y3] = pt(a0, r);
    const on = i === 0;
    const d = `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1} L${x2},${y2} A${r},${r} 0 0 0 ${x3},${y3} Z`;
    // neon suave: um traço desfocado por baixo (brilho) e o traço nítido por cima
    svg += `<path d="${d}" fill="none" stroke="url(#neon)" stroke-width="${on ? 14 : 9}" opacity="${on ? .75 : .45}" filter="url(#g)"/>
      <path d="${d}" fill="${on ? "rgba(214,74,120,.5)" : "rgba(40,6,40,.35)"}" stroke="${on ? "#ffe3ef" : "url(#neon)"}" stroke-width="${on ? 4.5 : 3}"/>`;
    const [px, py] = pt(i * 2 * Math.PI / n, (R + r) / 2 + 6), h = WHEEL_ITENS[i][3] * (on ? 1.12 : 1);
    imgs += `<img src="${PROD(img)}" style="position:absolute;left:${px}px;top:${py}px;height:${h}px;max-width:200px;object-fit:contain;transform:translate(-50%,-50%)${on ? " rotate(-4deg)" : ""};filter:drop-shadow(0 14px 18px rgba(20,0,20,.55))">`;
  });
  const [, nome, poder] = WHEEL_ITENS[0];
  return `<svg width="1080" height="1350" style="position:absolute;inset:0;z-index:1" viewBox="0 0 1080 1350">
      <defs><filter id="g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
        <linearGradient id="neon" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6fae"/><stop offset=".55" stop-color="#ff9a6a"/><stop offset="1" stop-color="#c77dff"/></linearGradient></defs>
      <circle cx="${cx}" cy="${cy}" r="${R + 16}" fill="none" stroke="url(#neon)" stroke-width="8" opacity=".45" filter="url(#g)"/>${svg}
      <circle cx="${cx}" cy="${cy}" r="${r - 14}" fill="none" stroke="url(#neon)" stroke-width="10" opacity=".6" filter="url(#g)"/>
      <circle cx="${cx}" cy="${cy}" r="${r - 14}" fill="rgba(30,6,20,.78)" stroke="url(#neon)" stroke-width="3"/></svg>
    <div style="position:absolute;inset:0;z-index:2">${imgs}</div>
    <div style="position:absolute;left:${cx - 130}px;top:${cy - 60}px;width:260px;text-align:center;z-index:3;color:#fffdf9">
      <p style="font-size:24px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#ffc2da">Equipado</p>
      <p style="font-size:38px;font-weight:800;line-height:1.05;margin-top:6px">${nome}</p>
      <p style="font-size:26px;font-weight:600;margin-top:6px;color:#9ff5e1">${poder}</p></div>`;
}
const HUD = `<div style="position:absolute;left:70px;top:76px;z-index:3;display:grid;gap:14px">
  ${[["♥", "#ff7bac", 300], ["⚡", "#5ff0d0", 250], ["★", "#e2c48f", 190]].map(([ic, c, w]) => `<div style="display:flex;align-items:center;gap:14px"><span style="width:38px;height:38px;border-radius:50%;background:rgba(20,0,15,.6);border:2px solid ${c};color:${c};display:grid;place-items:center;font-size:20px">${ic}</span><span style="width:${w}px;height:16px;border-radius:3px;background:${c};box-shadow:0 0 14px ${c}"></span></div>`).join("")}</div>`;
const NEON_BG = (foto, pos = "50% 50%") => `<div style="position:absolute;inset:0;background:url(${FOTO(foto)}) ${pos}/cover;filter:saturate(1.1) blur(1.5px);transform:scale(1.02)"></div>
  <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(76,22,70,.78) 0%, rgba(122,31,43,.5) 40%, rgba(70,18,60,.6) 70%, rgba(30,6,20,.92) 100%)"></div>
  <div style="position:absolute;inset:0;background:radial-gradient(ellipse 70% 55% at 50% 52%, rgba(255,110,170,.18), rgba(0,0,0,0) 70%)"></div>`;

/** Cada post: id, legenda (texto do Instagram) e slides (HTML de cada imagem). */
const POSTS = [
  {
    id: "01-sindico-custo-zero",
    slides: (n = 5) => [
      `<div class="s"><div class="ft baixo" style="background-image:url(${FOTO("loja4-frente")});background-position:50% 30%"></div>
        <div class="z mt-a"><span class="pill">Para síndicos</span>
        <h1 class="mt1" style="color:#fffdf9;font-size:80px">Um mini mercado 24h<br>no seu condomínio.<br><em>Custo zero.</em></h1>
        <p class="lead mt1" style="color:#fffdf9">A Mio instala, abastece e cuida de tudo.</p>
        <p class="arraste mt2" style="color:#fffdf9;margin-bottom:90px">Arraste para ver como funciona →</p></div>${rodape()}</div>`,
      `<div class="s bege">${tag(2, n)}<p class="eyebrow">O que a Mio faz</p><h2 class="mt1">Você não precisa se preocupar com <em>nada</em>.</h2>
        <ul class="lista mt3">
          <li><span class="check">✓</span><div>Projeto e instalação<small>Customizado para o espaço, em ~20 dias</small></div></li>
          <li><span class="check">✓</span><div>Abastecimento e reposição<small>Pelo nosso time, de forma discreta</small></div></li>
          <li><span class="check">✓</span><div>Manutenção e limpeza<small>Da loja e dos equipamentos</small></div></li>
          <li><span class="check">✓</span><div>Segurança<small>Nossa câmera ou a do condomínio</small></div></li>
        </ul>${rodape(false)}</div>`,
      `<div class="s vinho">${tag(3, n)}<p class="eyebrow">O que o condomínio ganha</p><h2 class="mt1">Mais conforto para quem mora. <em>Zero custo</em> para o condomínio.</h2>
        <ul class="lista mt3">
          <li><span class="check">✓</span><div>Mercado aberto 24h, a poucos passos de casa</div></li>
          <li><span class="check">✓</span><div>Um diferencial que valoriza o empreendimento</div></li>
          <li><span class="check">✓</span><div>Sem custo de implantação nem de manutenção</div></li>
          <li><span class="check">✓</span><div>Possibilidade de cashback para o condomínio</div></li>
        </ul>${rodape()}</div>`,
      `<div class="s bege">${tag(4, n)}<p class="eyebrow">Quem já tem uma Mio</p>
        <div class="mt3"><div class="num">21</div><p class="lead">condomínios atendidos</p></div>
        <div class="mt2"><div class="num">+1.800</div><p class="lead">apartamentos</p></div>
        <div class="mt2"><div class="num">+5.000</div><p class="lead">moradores (estimativa)</p></div>
        <p class="lead mt2" style="font-weight:700;color:#7a1f2b">Empresa do Vale. Sem franquia, com equipe própria.</p>${rodape(false)}</div>`,
      `<div class="s escuro"><div class="ft2" style="background-image:url(${FOTO("loja3-frente-b")});background-position:50% 75%"></div>${tag(5, n)}
        <div class="z"><h2 style="color:#fffdf9">Quer uma Mio no seu condomínio?</h2>
        <p class="lead mt1" style="color:#fffdf9">Atendemos condomínios a partir de 80 apartamentos em São José dos Campos e Jacareí.</p></div>
        <div class="z mt-a" style="margin-bottom:110px"><span class="pill" style="font-size:30px;padding:18px 32px;letter-spacing:.04em;text-transform:none">Fale com a gente: link na bio</span></div>${rodape()}</div>`,
    ],
    legenda: `Síndico, imagina oferecer aos moradores um mini mercado aberto 24h, dentro do condomínio, sem gastar nada? 🛒

A Mio Express instala, abastece, faz a manutenção e cuida da segurança. O condomínio só ganha: mais conforto, um diferencial que valoriza o empreendimento e, em alguns casos, cashback.

Já são 21 condomínios com uma Mio em São José dos Campos e Jacareí. E não somos franquia: quem cuida de tudo é o nosso próprio time.

👉 Quer levar para o seu? Fale com a gente pelo link na bio ou no WhatsApp (12) 99739-7730.

#mercadoautonomo #minimercado #condominio #sindico #saojosedoscampos #jacarei #sjc #valedoparaiba #mioexpress`,
  },
  {
    id: "02-morador-23h",
    slides: () => [
      `<div class="s" style="color:#fffdf9;background:#3b0d14"><div class="ft life" style="background-image:url(${LIFE("leite-italac")});background-position:50% 64%"></div>
        <div class="z"><p class="eyebrow" style="color:#e2c48f">23h47</p>
        <h1 class="mt1" style="font-size:92px">Acabou o leite?<br><em>Desce ali.</em></h1></div>${rodape()}</div>`,
    ],
    legenda: `Aquela hora em que bate a vontade (ou a emergência) e o mercado mais perto já fechou… 🌙

Na Mio é só descer: aberto 24h, dentro do seu condomínio. Pegou, passou no totem, pagou com Pix ou cartão. Pronto.

Marca aqui quem sempre lembra que acabou alguma coisa às 23h 👇

#mioexpress #mercado24h #condominio #saojosedoscampos #jacarei #conveniencia`,
  },
  {
    id: "03-como-comprar",
    slides: (n = 4) => [
      `<div class="s vinho"><p class="eyebrow" style="color:#e2c48f">Na Mio é assim</p>
        <h1 class="mt1">Pegou.<br>Passou.<br><em>Pagou.</em></h1>
        <p class="lead mt2">Comprar na Mio leva menos de 1 minuto. Arraste e veja →</p>
        <div class="produtos" style="right:20px;bottom:150px"><img src="${PROD("arm_doritos")}" style="height:420px;transform:rotate(-8deg)"><img src="${PROD("cocazero_lata")}" style="height:300px;margin-left:-40px;transform:rotate(6deg)"></div>${rodape()}</div>`,
      `<div class="s bege">${tag(2, n)}<div class="passo"><b>1</b><h2>Pegue o que precisar</h2></div>
        <p class="lead mt2">Bebidas geladas, snacks, congelados, sorvetes, limpeza e higiene. Tudo à mão, 24h por dia.</p>
        <div class="foto" style="top:auto;height:620px;background-image:url(${FOTO("loja-detalhe")});border-radius:36px;left:84px;right:84px;bottom:170px"></div>${rodape(false)}</div>`,
      `<div class="s bege">${tag(3, n)}<div class="passo"><b>2</b><h2>Passe no totem</h2></div>
        <p class="lead mt2">Aproxime o código de barras do leitor. O totem mostra cada item e o total na tela.</p>
        <div class="foto" style="top:auto;height:620px;background-image:url(${FOTO("loja-angulo")});border-radius:36px;left:84px;right:84px;bottom:170px"></div>${rodape(false)}</div>`,
      `<div class="s vinho">${tag(4, n)}<div class="passo"><b>3</b><h2>Pague como preferir</h2></div>
        <ul class="lista mt3"><li><span class="check">✓</span><div>Pix</div></li><li><span class="check">✓</span><div>Cartão de crédito ou débito</div></li><li><span class="check">✓</span><div>Aproximação ou chip</div></li></ul>
        <h2 class="mt3">Sem app.<br>Sem cadastro.<br><em>Sem fila.</em></h2>${rodape()}</div>`,
    ],
    legenda: `Pegou, passou, pagou. ✅ Comprar na Mio é simples assim:

1️⃣ Pegue o que precisar nas prateleiras e geladeiras
2️⃣ Passe os produtos no totem de autoatendimento
3️⃣ Pague com Pix ou cartão (aproximação ou chip)

Sem app, sem cadastro, sem fila. 24h por dia, dentro do seu condomínio.

Salva esse post para mostrar para quem ainda não conhece a Mio do prédio 😉

#mioexpress #mercadoautonomo #autoatendimento #condominio #saojosedoscampos`,
  },
  {
    id: "04-duvidas-sindico",
    slides: (n = 6) => {
      const qs = [
        ["Qual o custo para o condomínio?", "Zero. E alguns condomínios ainda podem ter retorno financeiro (cashback), conforme as condições de cada unidade."],
        ["E se alguém furtar?", "A responsabilidade é 100% da Mio. O condomínio só ajuda com a identificação dos moradores."],
        ["Tem câmera de segurança?", "Instalamos a nossa câmera ou usamos a do próprio condomínio. A escolha é do síndico."],
        ["Quanto tempo leva a instalação?", "Em média 20 dias corridos, porque cada projeto é feito sob medida para o espaço."],
        ["Qual o tamanho mínimo?", "Atendemos condomínios a partir de 80 apartamentos, para garantir variedade e reposição constante."],
      ];
      return [
        `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-frente-c")});background-position:50% 40%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Síndico pergunta, a Mio responde</p>
        <h1 class="mt1" style="font-size:92px">5 dúvidas sobre<br>ter um mercado<br><em>no condomínio</em></h1>
        <p class="arraste mt2">Arraste →</p></div>${rodape()}</div>`,
        ...qs.map(([q, a], i) => `<div class="s bege">${tag(i + 2, n)}<p class="q">Dúvida ${i + 1}</p><h2 class="mt1">${q}</h2>
          <div class="card mt2"><p class="lead" style="opacity:1">${a}</p></div>
          <div class="foto" style="top:auto;height:440px;background-image:url(${[FOTO("loja4-frente"), FOTO("loja3-perfil"), FOTO("loja3-frente-b"), FOTO("loja3-lateral"), FOTO("loja3-geladeiras")][i]});border-radius:36px;left:84px;right:84px;bottom:170px"></div>${rodape(false)}</div>`),
      ];
    },
    legenda: `As 5 perguntas que mais ouvimos de síndicos (e as respostas diretas) 👇

💰 Custo: zero
🔒 Furto: responsabilidade 100% da Mio
📹 Câmera: a nossa ou a do condomínio
⏱️ Instalação: ~20 dias
🏢 Tamanho mínimo: 80 apartamentos

Ficou alguma dúvida? Manda nos comentários ou chama no WhatsApp pelo link na bio.

Envie para o síndico do seu prédio! 📲

#sindico #sindicoprofissional #condominio #mercadoautonomo #saojosedoscampos #jacarei #mioexpress`,
  },
  {
    id: "05-picole-los-los",
    slides: (n = 2) => [
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loslos-picoles")});background-position:50% 30%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Calor? A gente resolve</p>
        <h1 class="mt1">Picolé <em>Los Los</em><br>a poucos passos<br>de casa.</h1>
        <p class="arraste mt2">Arraste →</p></div>${rodape()}</div>`,
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loslos-freezer")});background-position:50% 25%"></div>${tag(2, n)}
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">No freezer da sua Mio</p>
        <h2 class="mt1">Vários sabores,<br><em>24h por dia.</em></h2>
        <p class="lead mt1">Desce, escolhe e paga no totem.<br>Sem fila e sem sair do condomínio.</p></div>${rodape()}</div>`,
    ],
    legenda: `Pistache, choco dubai, ovomaltine, doce de leite, speculoos… 🍦

Os picolés Los Los estão no freezer da sua Mio, 24h por dia. Qual é o seu favorito? Vota aqui embaixo 👇

#loslos #picole #sorvete #mioexpress #condominio #saojosedoscampos #verao`,
  },
  {
    id: "06-nao-somos-franquia",
    slides: (n = 4) => [
      `<div class="s"><div class="foto escura" style="background-image:url(${FOTO("geladeiras")})"></div>
        <div class="z mt-a" style="margin-bottom:110px"><span class="pill">Do Vale, para o Vale</span>
        <h1 class="mt1" style="color:#fffdf9">A Mio não é <em>franquia.</em></h1>
        <p class="lead mt1" style="color:#fffdf9">E isso faz diferença no preço e no atendimento do seu condomínio.</p>
        <p class="arraste mt2" style="color:#fffdf9">Arraste →</p></div>${rodape()}</div>`,
      `<div class="s bege">${tag(2, n)}<p class="eyebrow">1 · Preço</p><h2 class="mt1">Sem taxa de franquia, <em>preço mais justo</em> na prateleira.</h2>
        <p class="lead mt2">Redes de franquia repassam royalties e taxas para a marca. A Mio não paga nada disso, e essa diferença fica no preço dos produtos.</p>
        <div class="foto" style="top:auto;height:520px;background-image:url(${FOTO("loja3-prateleiras")});background-position:50% 65%;border-radius:36px;left:84px;right:84px;bottom:170px"></div>${rodape(false)}</div>`,
      `<div class="s vinho">${tag(3, n)}<p class="eyebrow">2 · Atendimento</p><h2 class="mt1">Quem decide está <em>aqui do lado</em>, não em outro estado.</h2>
        <ul class="lista mt3">
          <li><span class="check">✓</span><div>Síndico fala direto com a Mio<small>Sem central de atendimento de rede</small></div></li>
          <li><span class="check">✓</span><div>Reposição rápida<small>Com equipe própria em SJC e Jacareí</small></div></li>
          <li><span class="check">✓</span><div>Mix do jeito do condomínio<small>A gente ouve os moradores e ajusta</small></div></li>
        </ul>${rodape()}</div>`,
      `<div class="s bege">${tag(4, n)}<p class="eyebrow">3 · Do Vale, para o Vale</p>
        <div class="mt3"><div class="num">21</div><p class="lead">condomínios em São José dos Campos e Jacareí</p></div>
        <h2 class="mt2">Empresa local, equipe própria, <em>zero franquia.</em></h2>
        <div class="foto" style="top:auto;height:300px;background-image:url(${FOTO("loja4-frente")});background-position:50% 45%;border-radius:36px;left:84px;right:84px;bottom:270px"></div>
        <div class="z mt-a" style="margin-bottom:110px"><span class="pill" style="font-size:30px;padding:18px 32px;letter-spacing:.04em;text-transform:none">Quer uma Mio no seu condomínio? Link na bio</span></div>${rodape(false)}</div>`,
    ],
    legenda: `A Mio Express não é franquia. E isso muda tudo pra você. 💛

💰 Sem royalties e taxas de rede: essa economia vira preço mais justo na prateleira.
🤝 O síndico fala direto com quem decide, aqui do lado, e não com uma central em outro estado.
🚚 Reposição rápida com equipe própria em São José dos Campos e Jacareí.

Já são 21 condomínios com uma Mio. Bora pro próximo? 🚀

Fale com a gente pelo link na bio ou no WhatsApp (12) 99739-7730.

#saojosedoscampos #jacarei #valedoparaiba #empresalocal #mercadoautonomo #condominio #sindico #mioexpress`
  },
  {
    id: "07-halloween",
    slides: () => [
      `<div class="s escuro">
        <p class="eyebrow">31/10 · Halloween no condomínio</p>
        <h1 class="mt1">Doces ou travessuras?<br><em>Os doces estão na Mio.</em></h1>
        <p class="lead mt2">A criançada vai bater na sua porta. Garanta os doces sem sair do condomínio, a qualquer hora.</p>
        <div class="produtos" style="left:30px;right:30px;bottom:170px;justify-content:center">
          <img src="${PROD("arm_fini_dentadura")}" style="height:330px;margin-right:-30px;transform:rotate(-8deg)">
          <img src="${PROD("arm_kitkat")}" style="height:170px;margin-right:-20px;transform:rotate(4deg)">
          <img src="${PROD("arm_mms_chocolate")}" style="height:330px;margin-right:-30px">
          <img src="${PROD("arm_bis")}" style="height:230px;margin-right:-30px;transform:rotate(-4deg)">
          <img src="${PROD("arm_fini_tubes")}" style="height:340px;transform:rotate(8deg)">
        </div>${rodape()}</div>`,
    ],
    legenda: `Doces ou travessuras? 🎃🍬

Neste sábado (31/10) a criançada vai bater na sua porta, e os doces estão logo ali na sua Mio: Fini, M&M's, KitKat, Bis e muito mais, 24h por dia, dentro do condomínio.

Sem sair de casa, sem fila. Pegou, passou, pagou. 😉

Marca aqui o vizinho que sempre esquece de comprar os doces 👇

#halloween #docesoutravessuras #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "07b-halloween-minimal",
    slides: () => [
      `<div class="s" style="background:radial-gradient(ellipse 70% 55% at 50% 47%, #7a1f2b 0%, #3b0d14 55%, #1c0609 100%);color:#fffdf9;align-items:center;text-align:center">
        <p class="eyebrow" style="margin-top:10px">31 de outubro</p>
        <img src="${PROD("arm_fini_dentadura")}" style="position:absolute;left:50%;top:50%;height:540px;transform:translate(-50%,-62%) rotate(-6deg);filter:drop-shadow(0 40px 60px rgba(0,0,0,.55)) drop-shadow(0 0 80px rgba(176,141,87,.25))">
        <div class="mt-a" style="margin-bottom:150px"><h2 style="font-size:64px">Fantasia de última hora?</h2><p class="lead mt1" style="font-size:32px">Tem na Mio. 24h, dentro do condomínio.</p></div>
        <div class="rodape" style="justify-content:center"><img src="${LOGO_W}"></div></div>`,
    ],
    legenda: `Fantasia de última hora? 🧛‍♂️

Os doces (e os dentes de vampiro) estão na sua Mio, 24h por dia, dentro do condomínio. Quando a criançada bater na porta neste sábado, você já está preparado. 🎃

#halloween #docesoutravessuras #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "08-noite-de-jogo",
    slides: () => [
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-geladeiras")});background-position:30% 55%;background-size:auto 1600px"></div>
        <div class="z mt-a" style="margin-bottom:120px"><p class="eyebrow" style="color:#e2c48f">Sexta à noite</p>
        <h1 class="mt1">Dia de jogo?<br><em>A geladeira<br>tá logo ali.</em></h1>
        <p class="mt1" style="font-size:22px;opacity:.7">Beba com moderação. Venda proibida para menores de 18 anos.</p></div>${rodape()}</div>`,
    ],
    legenda: `Hoje tem jogo? ⚽🍺

Cerveja gelada, Doritos, Pringles e refri estão na sua Mio, 24h por dia, dentro do condomínio. Desce no intervalo e volta antes do segundo tempo. 😉

Marca aqui a turma do jogo 👇

Beba com moderação. Venda de bebidas alcoólicas proibida para menores de 18 anos.

#futebol #diadejogo #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "09-halloween-fantasias",
    slides: () => {
      const foto = (n, extra = "") => `<div class="s" style="padding:0;background:#3b0d14"><div style="position:absolute;inset:0;background:url(${HW(n)}) center/cover"></div>${extra}
        <div style="position:absolute;left:0;right:0;bottom:64px;display:flex;justify-content:center;z-index:2"><img src="${LOGO_W}" style="height:58px;opacity:.92"></div></div>`;
      return [
        foto("carrinho-fantasma", `<div style="position:absolute;left:84px;right:84px;top:96px;text-align:center;color:#fffdf9;z-index:2"><p class="eyebrow" style="color:#e2c48f">Halloween na Mio</p><h2 class="mt1" style="font-size:64px;text-shadow:0 2px 24px rgba(0,0,0,.35)">Até os produtos<br>se fantasiaram.</h2></div>`),
        foto("lata-abobora"),
        foto("garrafa-fantasma"),
        foto("mumia"),
        foto("picole-vampiro"),
        `<div class="s" style="background:radial-gradient(ellipse 80% 60% at 50% 45%, #7a1f2b 0%, #3b0d14 70%);color:#fffdf9;align-items:center;justify-content:center;text-align:center">
          <p class="eyebrow" style="color:#e2c48f">31 de outubro</p>
          <h1 class="mt1" style="font-size:96px">Doces ou<br>travessuras?</h1>
          <p class="lead mt2" style="font-size:36px">Doces, refri gelado e tudo para a noite.<br>24h, dentro do seu condomínio.</p>
          <div class="mt3" style="border:2px dashed #e2c48f;border-radius:28px;padding:28px 44px">
            <p style="font-size:24px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:#e2c48f">Cupom no totem</p>
            <p style="font-size:72px;font-weight:800;letter-spacing:.04em;margin-top:6px">MIOWEEN10</p>
            <p style="font-size:30px;font-weight:600;margin-top:4px">10% off em doces · sexta e sábado (30 e 31/10)</p>
          </div>
          <div style="position:absolute;left:0;right:0;bottom:64px;display:flex;justify-content:center"><img src="${LOGO_W}" style="height:58px"></div></div>`,
      ];
    },
    legenda: `Na Mio, até os produtos entraram no clima. 🎃👻

Abóbora, fantasma, múmia, vampiro… e o nosso carrinho também quis se fantasiar.

Neste sábado (31/10) a criançada vai bater na sua porta: doces, refri gelado e tudo para a noite estão na sua Mio, 24h por dia, dentro do condomínio.

🍬 E tem cupom: nesta sexta e sábado (30 e 31/10), use MIOWEEN10 no totem e ganhe 10% de desconto em doces.

Qual fantasia ficou melhor? Comenta aqui 👇

#halloween #docesoutravessuras #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "10-teste-foto-real",
    slides: () => [
      `<div class="s" style="color:#fffdf9;background:#3b0d14"><div class="ft2" style="background-image:url(${FOTO("loja3-prateleiras")});background-position:50% 62%"></div>
        <div class="z"><p class="eyebrow">23h47</p>
        <h1 class="mt1">Acabou o leite?<br><em>Desce ali.</em></h1>
        <p class="lead mt1">Sua Mio fica aberta 24h, dentro do condomínio. Sem fila, sem trânsito,<br>sem sair de chinelo.</p></div>${rodape()}</div>`,
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-frente-c")});background-position:50% 40%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Síndico pergunta, a Mio responde</p>
        <h1 class="mt1" style="font-size:92px">5 dúvidas sobre<br>ter um mercado<br><em>no condomínio</em></h1>
        <p class="arraste mt2">Arraste →</p></div>${rodape()}</div>`,
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-totem")});background-position:50% 30%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Na Mio é assim</p>
        <h1 class="mt1">Pegou. Passou.<br><em>Pagou.</em></h1>
        <p class="lead mt1">Sem app, sem cadastro.<br>Pix ou cartão no totem.</p></div>${rodape()}</div>`,
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-geladeiras")});background-position:30% 55%;background-size:auto 1600px"></div>
        <div class="z mt-a" style="margin-bottom:120px"><p class="eyebrow" style="color:#e2c48f">Sexta à noite</p>
        <h1 class="mt1">Dia de jogo?<br><em>A geladeira<br>tá logo ali.</em></h1>
        <p class="mt1" style="font-size:22px;opacity:.7">Beba com moderação. Venda proibida para menores de 18 anos.</p></div>${rodape()}</div>`,
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-loslos")});background-position:-130px -760px;background-size:auto 1900px"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Calor? A gente resolve</p>
        <h1 class="mt1">Picolé <em>Los Los</em><br>a poucos passos<br>de casa.</h1></div>${rodape()}</div>`,
    ],
    legenda: `teste de layout`,
  },
  {
    id: "13-resultado-concurso",
    slides: () => [
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${KIT});background-position:50% 20%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><span class="pill">Resultado do concurso</span>
        <h1 class="mt1" style="font-size:92px">E o churrasco<br><em>vai para…</em> 🔥</h1>
        <p class="mt1" style="font-size:58px;font-weight:700;letter-spacing:-.01em">${VENCEDOR}</p>
        <p class="lead mt1" style="font-style:italic;font-size:34px">“${FRASE}”</p></div>${rodape()}</div>`,
    ],
    legenda: `🔥 Resultado do concurso cultural Churrasco com os Vizinhos!

Parabéns, ${VENCEDOR}! Sua resposta emocionou a gente: comemorar a chegada da sua filha com os amigos merece um churrasco completo da Mio! 🥩🍻👶

Já mandamos uma mensagem no direct pra combinar a entrega. Lembrando: a Mio nunca pede senha, pagamento ou dados bancários.

Obrigado a todo mundo que participou! Teve muita resposta boa, e vem mais ação por aí. 💛

#concursocultural #churrasco #churrascocomosvizinhos #saojosedoscampos #jacarei #condominio #mioexpress`,
  },
  {
    id: "14-black-friday",
    // percentual e cupom da Black Friday (o código no totem precisa ter 8+ caracteres, maiúsculas e números)
    slides: () => [
      `<div class="s" style="color:#fffdf9;background:#120709;align-items:center;text-align:center">
        <div style="position:absolute;inset:0;background:url(${FOTO("loja3-letreiro")}) 50% 40%/cover;opacity:.55"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 70% at 50% 52%, rgba(122,31,43,.5) 0%, rgba(59,13,20,.93) 55%, #120608 100%)"></div>
        <div class="z" style="margin-top:20px"><p class="eyebrow" style="color:#e2c48f;letter-spacing:.32em">Mio Express apresenta</p>
        <p style="font-size:120px;font-weight:800;letter-spacing:-.02em;line-height:1;margin-top:22px">BLACK<br>FRIDAY</p></div>
        <div class="z" id="pct" style="margin-top:46px;display:flex;align-items:flex-start;gap:6px;color:#e2c48f">
          <span style="font-size:300px;font-weight:800;line-height:1.02;padding:0 .1em .04em .02em;margin-right:-.08em;letter-spacing:-.06em;background:linear-gradient(180deg,#f3dcaa 0%,#b08d57 60%,#8a6a3a 100%);-webkit-background-clip:text;color:transparent">${BF_PCT}</span>
          <span style="font-size:120px;font-weight:800;line-height:1;margin-top:10px">%</span></div>
        <p class="z" id="off" style="font-size:58px;font-weight:700;margin-top:-42px;letter-spacing:.04em;line-height:1;white-space:nowrap;display:inline-block;padding-left:.04em">OFF EM TUDO</p><script>document.fonts.ready.then(()=>{const t=document.getElementById("pct").getBoundingClientRect().width;const o=document.getElementById("off");const w=o.getBoundingClientRect().width;o.style.fontSize=(parseFloat(getComputedStyle(o).fontSize)*t/w)+"px"})</script>
        <p class="z" style="font-size:34px;font-weight:600;margin-top:18px;opacity:1"><span style="font-size:44px;font-weight:700;color:#e2c48f">em compras acima de R$ ${BF_MIN}</span><br><span style="font-size:30px;opacity:.85">Só nesta sexta, 27/11 · 24h na sua Mio</span></p>
        <div class="z" style="margin-top:40px;border:2px dashed #e2c48f;border-radius:28px;padding:22px 52px">
          <p style="font-size:22px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#e2c48f">Cupom no totem</p>
          <p style="font-size:64px;font-weight:800;letter-spacing:.06em;margin-top:4px">${BF_CUPOM}</p></div>
        <div style="position:absolute;left:0;right:0;bottom:64px;display:flex;justify-content:center;z-index:2"><img src="${LOGO_W}" style="height:58px"></div></div>`,
    ],
    legenda: `🖤 BLACK FRIDAY NA MIO 🖤

Nesta sexta, 27/11, é ${BF_PCT}% de desconto em TUDO na sua Mio, em compras acima de R$ ${BF_MIN}. Bebidas, snacks, congelados, sorvetes, limpeza… vale pra cesta inteira.

É só digitar o cupom ${BF_CUPOM} no totem na hora de pagar. Vale o dia inteiro, da meia-noite às 23h59. Aproveita pra abastecer a casa pro fim de semana! 🛒

Sem fila, sem trânsito, sem estacionamento lotado: só descer de chinelo. 😉

Marca aqui quem precisa saber disso 👇

#blackfriday #mioexpress #condominio #saojosedoscampos #jacarei #mercado24h`,
  },
  {
    id: "15-dia-do-sindico",
    slides: () => [
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja4-frente")});background-position:50% 92%;background-size:auto 1650px"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">30 de novembro</p>
        <h1 class="mt1" style="font-size:92px">Feliz Dia<br>do <em>Síndico!</em></h1>
        <p class="lead mt1">Obrigado a quem cuida do lugar<br>onde a gente mora, todos os dias.</p></div>${rodape()}</div>`,
    ],
    legenda: `Hoje é o Dia do Síndico! 💛

Resolver vazamento, mediar a reunião, cuidar da segurança, da limpeza e ainda responder o grupo do prédio no domingo à noite. Não é pouca coisa.

A todos os síndicos e síndicas que cuidam dos condomínios do Vale: obrigado! Foi graças à confiança de vocês que a Mio chegou a 21 condomínios em São José dos Campos e Jacareí.

Marca aqui o síndico ou a síndica do seu prédio 👇

#diadosindico #sindico #sindicoprofissional #condominio #saojosedoscampos #jacarei #mioexpress`,
  },
  {
    id: "16-gta-maratona",
    // capa: ilustração do GPT (GTA_CAPA). Nada de logo, fonte ou personagem do jogo: só o clima.
    slides: () => [
      `<div class="s" style="color:#fffdf9"><div style="position:absolute;inset:0;background:url(${f(GTA_CAPA)}) 50% 50%/cover"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(40,8,40,.8) 0%, rgba(40,8,40,.35) 22%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 80%, rgba(30,6,20,.75) 100%)"></div>
        <div class="z"><p class="eyebrow" style="color:#ffc2da;text-shadow:0 2px 12px rgba(0,0,0,.6)">Nova missão desbloqueada</p>
        <h1 class="mt1" style="font-size:78px;text-shadow:0 4px 24px rgba(30,0,30,.7)">Maratona sem<br>sair do <em style="color:#ffc2da">condomínio.</em></h1></div>
        ${rodape(true, "Arraste →")}</div>`,
      `<div class="s" style="color:#fffdf9;background:#2a0820">
        <div style="position:absolute;inset:0;background:url(${f("assets/source/gta/loja.png")}) 50% 50%/cover"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(circle 470px at 50% 52%, rgba(30,6,30,.6), rgba(30,6,30,.15) 100%), linear-gradient(180deg, rgba(30,6,30,.55) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 75%, rgba(30,6,30,.85) 100%)"></div>
        ${HUD}
        <img src="${LOGO_W}" style="position:absolute;right:70px;top:80px;height:56px;z-index:3">
        <div style="position:absolute;left:70px;top:258px;z-index:3;padding:14px 22px;border-left:5px solid #ff7bac;background:rgba(20,0,20,.62);border-radius:4px 12px 12px 4px">
          <p style="font-size:20px;font-weight:700;letter-spacing:.2em;color:#ff9ec4">OBJETIVO</p>
          <p style="font-size:28px;font-weight:700;margin-top:2px">Estocar suprimentos para a maratona</p></div>
        ${wheel(540, 760, 370, 156)}
        <div style="position:absolute;left:70px;right:70px;bottom:150px;z-index:3;display:flex;justify-content:center;gap:18px">
          ${[["□", "+100 vida", "#ff7bac"], ["○", "Munição extra", "#5ff0d0"], ["△", "Modo relax", "#e2c48f"]].map(([b, t, c]) => `<span style="display:flex;align-items:center;gap:12px;padding:12px 20px;border-radius:14px;background:rgba(20,0,15,.7);border:2px solid ${c};box-shadow:0 0 16px ${c}66;font-size:26px;font-weight:600;white-space:nowrap"><b style="width:36px;height:36px;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;font-size:20px">${b}</b>${t}</span>`).join("")}</div>
        <p style="position:absolute;left:0;right:0;bottom:70px;text-align:center;z-index:3;font-size:22px;font-weight:600;opacity:.8;letter-spacing:.06em">Beba com moderação · venda proibida para menores de 18 anos</p></div>`,
      `<div class="s" style="color:#fffdf9;background:#1a0618">
        <div style="position:absolute;inset:0;background:url(${f("assets/source/gta/sofa.webp")}) 50% 50%/cover"></div>
        <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(20,4,24,.92) 0%, rgba(20,4,24,.7) 22%, rgba(20,4,24,0) 40%, rgba(0,0,0,0) 82%, rgba(20,4,24,.7) 100%)"></div>
        <div class="z" style="margin-top:-6px">
          <p class="eyebrow" style="color:#5ff0d0;text-shadow:0 0 14px rgba(95,240,208,.6)">✔ Objetivo concluído</p>
          <p style="font-size:112px;font-weight:800;font-style:italic;line-height:.92;letter-spacing:-.02em;margin-top:16px;text-shadow:0 0 30px rgba(255,123,172,.55), 0 4px 0 #7a1f2b">MISSÃO<br><span style="color:#ffc2da">CUMPRIDA</span></p>
          <div style="display:inline-flex;align-items:center;gap:16px;margin-top:26px;padding:12px 22px;border-radius:12px;background:rgba(20,0,20,.65);border:2px solid #e2c48f">
            <span style="font-size:20px;font-weight:700;letter-spacing:.18em;color:#e2c48f">RECOMPENSA</span>
            <span style="font-size:28px;font-weight:700">Loja aberta 24h no térreo</span></div></div>
        <div style="position:absolute;right:70px;top:84px;z-index:3;width:210px;text-align:center">
          <svg width="210" height="210" viewBox="0 0 210 210">
            <defs><clipPath id="mm"><circle cx="105" cy="105" r="98"/></clipPath></defs>
            <circle cx="105" cy="105" r="102" fill="rgba(20,0,24,.8)" stroke="#fffdf9" stroke-width="4"/>
            <g clip-path="url(#mm)" stroke="rgba(255,255,255,.28)" stroke-width="16" fill="none">
              <path d="M0 140 H210 M70 0 V210 M150 0 V210"/></g>
            <g clip-path="url(#mm)" fill="rgba(255,255,255,.12)"><rect x="84" y="20" width="52" height="106" rx="6"/><rect x="164" y="40" width="50" height="86" rx="6"/><rect x="0" y="30" width="56" height="96" rx="6"/></g>
            <path d="M105 160 V140 H70 V75" fill="none" stroke="#ff7bac" stroke-width="6" stroke-dasharray="2 9" stroke-linecap="round"/>
            <path d="M105 150 l-12 22 l12 -6 l12 6 z" fill="#5ff0d0"/>
            <circle cx="70" cy="64" r="20" fill="#7a1f2b" stroke="#fffdf9" stroke-width="3"/>
            <text x="70" y="72" text-anchor="middle" font-family="M" font-weight="800" font-size="22" fill="#fffdf9">M</text>
          </svg>
          <p style="font-size:22px;font-weight:700;margin-top:8px;text-shadow:0 2px 8px #000">Mio · 30 m</p></div>
        ${rodape()}</div>`,
    ],
    legenda: `🎮 GTA VI CHEGOU! E a missão de hoje é uma só: maratona sem sair do condomínio.

O jogo mais esperado da década finalmente saiu e ninguém quer pausar pra ir ao mercado. Por isso a loja de suprimentos fica no térreo:

🍕 Pizza Sadia: +100 de vida
🌶️ Doritos e Pringles: munição extra
🍜 Cup Noodles: pra missão da madrugada
🍺 Cerveja gelada: modo relax (com moderação 😉)

Aberta 24h, Pix ou cartão no totem, sem app e sem cadastro. Desce de chinelo e volta pro controle.

E aí, vai virar a noite em Vice City? 👇

#GTA6 #GTAVI #ViceCity #gamer #maratona #mioexpress #condominio #saojosedoscampos #jacarei
Beba com moderação. Venda proibida para menores de 18 anos.`,
  },
  // dezembro de 2026
  {
    id: "17-calor-picole",
    slides: () => [
      `<div class="s" style="color:#fffdf9;background:#3b0d14"><div class="ft life" style="background-image:url(${LIFE("sorvete-3")});background-position:50% 60%"></div>
        <div class="z"><p class="eyebrow" style="color:#e2c48f">O verão chegou</p>
        <h1 class="mt1" style="font-size:92px">Calorão?<br><em>Desce ali.</em></h1></div>${rodape()}</div>`,
    ],
    legenda: `O verão chegou antes do calendário. ☀️

Picolé Los Los gelado te esperando no térreo: pistache recheado, doce de leite, Ovomaltine, pudim… e outros sabores que somem rápido do freezer. 🍦

Aberto 24h, sem fila, sem trânsito. Pix ou cartão no totem.

Qual é o seu sabor? 👇

#loslos #picole #verao #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "18-natal-cupom",
    // cupom de Natal (precisa existir no totem: 10%, de 18 a 25/12)
    slides: () => [
      `<div class="s" style="color:#fffdf9;background:#120709;align-items:center;text-align:center">
        <div style="position:absolute;inset:0;background:url(${FOTO("loja3-prateleiras")}) 50% 45%/cover;opacity:.45"></div>
        <div style="position:absolute;inset:0;background:radial-gradient(ellipse 90% 70% at 50% 52%, rgba(122,31,43,.55) 0%, rgba(59,13,20,.94) 58%, #160609 100%)"></div>
        <div class="z" style="margin-top:20px"><p class="eyebrow" style="color:#e2c48f;letter-spacing:.32em">✦ Natal na Mio ✦</p>
        <p style="font-size:104px;font-weight:800;letter-spacing:-.02em;line-height:1;margin-top:22px">Cupom<br>de Natal</p></div>
        <div class="z" id="pct" style="margin-top:46px;display:flex;align-items:flex-start;gap:6px;color:#e2c48f">
          <span style="font-size:280px;font-weight:800;line-height:1.02;padding:0 .1em .04em .02em;margin-right:-.08em;letter-spacing:-.06em;background:linear-gradient(180deg,#f3dcaa 0%,#b08d57 60%,#8a6a3a 100%);-webkit-background-clip:text;color:transparent">10</span>
          <span style="font-size:110px;font-weight:800;line-height:1;margin-top:10px">%</span></div>
        <p class="z" style="font-size:44px;font-weight:700;margin-top:-30px">em panetones, chocotones e bebidas</p>
        <p class="z" style="font-size:32px;font-weight:600;margin-top:16px;opacity:.85">De 18 a 25/12 · 24h na sua Mio</p>
        <div class="z" style="margin-top:40px;border:2px dashed #e2c48f;border-radius:28px;padding:22px 52px">
          <p style="font-size:22px;font-weight:700;letter-spacing:.18em;text-transform:uppercase;color:#e2c48f">Cupom no totem</p>
          <p style="font-size:64px;font-weight:800;letter-spacing:.06em;margin-top:4px">MIONATAL10</p></div>
        <div style="position:absolute;left:0;right:0;bottom:64px;display:flex;justify-content:center;z-index:2"><img src="${LOGO_W}" style="height:58px"></div></div>`,
    ],
    legenda: `🎄 NATAL NA MIO 🎄

De 18 a 25/12, é 10% de desconto em panetones, chocotones e bebidas com o cupom MIONATAL10 no totem.

Ceia, amigo secreto, visita de última hora… a Mio fica aberta 24h, inclusive no Natal. É só descer.

Marca aqui quem sempre esquece o panetone 👇

#natal #panetone #mioexpress #condominio #saojosedoscampos #jacarei
Beba com moderação. Venda proibida para menores de 18 anos.`,
  },
  {
    id: "19-nao-fecha",
    slides: () => [
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja4-morador")});background-position:50% 40%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Natal e Ano Novo</p>
        <h1 class="mt1" style="font-size:96px">A Mio<br><em>não fecha.</em></h1>
        <p class="lead mt1">Nem no feriado, nem na virada.<br>Aberta 24h, abastecida pras festas.</p></div>${rodape()}</div>`,
    ],
    legenda: `Fim de ano é assim: o mercado fecha mais cedo, a fila dobra e sempre falta alguma coisa. 🎄

Na Mio, não. Ficamos abertos 24h no Natal e no Ano Novo, com a loja abastecida pras festas: refri, cerveja, panetone, gelados e o que mais faltar na ceia.

Síndico: é mais um motivo pros moradores agradecerem a decisão de ter uma Mio no condomínio. 😉

#natal #anonovo #mercado24h #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "20-feliz-natal",
    slides: () => [
      `<div class="s" style="color:#fffdf9;align-items:center;text-align:center;background:radial-gradient(ellipse 90% 60% at 50% 40%,#8a2433 0%,#7a1f2b 45%,#3b0d14 100%)">
        ${[[150,180,46,.9],[880,260,34,.7],[220,720,26,.6],[860,860,40,.8],[520,120,22,.6],[120,1040,30,.5],[930,1120,24,.5]].map(([x,y,sz,o])=>`<svg style="position:absolute;left:${x}px;top:${y}px;opacity:${o}" width="${sz}" height="${sz}" viewBox="0 0 24 24"><path d="M12 0l2.6 9.4L24 12l-9.4 2.6L12 24l-2.6-9.4L0 12l9.4-2.6z" fill="#e2c48f"/></svg>`).join("")}
        <p class="z" style="margin-top:300px;font-size:40px;font-weight:700;letter-spacing:.3em;color:#e2c48f">FELIZ</p>
        <p class="z" style="font-size:200px;font-weight:800;line-height:1;letter-spacing:-.03em;margin-top:6px">Natal</p>
        <div class="z" style="width:120px;height:3px;background:#e2c48f;margin:60px 0"></div>
        <p class="z" style="font-size:42px;font-weight:500;line-height:1.45">Obrigado por deixar a Mio<br>fazer parte do seu dia a dia.</p>
        <div style="position:absolute;left:0;right:0;bottom:64px;display:flex;justify-content:center;z-index:2"><img src="${LOGO_W}" style="height:64px"></div></div>`,
    ],
    legenda: `Feliz Natal! 🎄✨

Obrigado a cada morador, síndico e parceiro que deixou a Mio fazer parte do dia a dia em 2026. Foram 21 condomínios, milhares de compras de madrugada e muito picolé.

Que a ceia seja farta e sem ninguém precisar sair de casa pra comprar o que faltou. (Se faltar, a gente tá no térreo. 😉)

Boas festas, da equipe Mio Express. 💛

#feliznatal #natal #mioexpress #condominio #saojosedoscampos #jacarei`,
  },
  {
    id: "21-nosso-2026",
    slides: (n = 3) => [
      `<div class="s" style="color:#fffdf9"><div class="ft baixo" style="background-image:url(${FOTO("loja3-frente-b")});background-position:50% 50%"></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="eyebrow" style="color:#e2c48f">Retrospectiva</p>
        <h1 class="mt1" style="font-size:100px">Nosso<br><em>2026.</em></h1>
        <p class="arraste mt2">Arraste →</p></div>${rodape()}</div>`,
      `<div class="s bege">${tag(2, n)}<p class="eyebrow" style="color:#7a1f2b">Em números</p>
        <div style="display:grid;gap:56px;margin-top:90px">
          <div><div class="num">21</div><p class="lead">condomínios com uma Mio</p></div>
          <div><div class="num">+1.800</div><p class="lead">apartamentos atendidos</p></div>
          <div><div class="num">+5.000</div><p class="lead">moradores com mercado no térreo</p></div>
        </div>${rodape(false)}</div>`,
      `<div class="s vinho">${tag(3, n)}<p class="eyebrow">Pra 2027</p><h2 class="mt1">Mais condomínios, <em>mais novidades</em> na prateleira.</h2>
        <ul class="lista mt3">
          <li><span class="check">✓</span><div>Novos condomínios em SJC e Jacareí<small>Seu prédio pode ser o próximo</small></div></li>
          <li><span class="check">✓</span><div>Mix ajustado ao que vocês pedem<small>Fala com a gente no direct</small></div></li>
          <li><span class="check">✓</span><div>Continuamos sem franquia<small>Equipe própria e preço mais justo</small></div></li>
        </ul>${rodape()}</div>`,
    ],
    legenda: `Nosso 2026 em números. 💛

21 condomínios, mais de 1.800 apartamentos e mais de 5.000 moradores com um mercado aberto 24h no térreo.

Obrigado a cada síndico que confiou na gente e a cada morador que desceu de chinelo pra buscar o que faltava.

Em 2027 tem mais: novos condomínios em São José dos Campos e Jacareí e um mix cada vez mais do jeito de vocês.

Síndico, quer uma Mio no seu condomínio? Link na bio. 👆

#retrospectiva2026 #mioexpress #condominio #sindico #saojosedoscampos #jacarei`,
  },
  {
    id: "22-virada",
    slides: () => [
      `<div class="s" style="color:#fffdf9"><div class="ft" style="background-image:url(${FOTO("loja3-geladeiras")});background-position:50% 50%"></div>
        <div class="z"><p class="eyebrow">31 de dezembro</p>
        <h1 class="mt1" style="font-size:96px">Faltou refri<br>pra virada?<br><em>Desce ali.</em></h1></div>
        <div class="z mt-a" style="margin-bottom:110px"><p class="lead" style="text-shadow:0 2px 16px rgba(30,6,10,.8)">A Mio não fecha nem na virada.<br>Feliz 2027! 🥂</p></div>${rodape()}</div>`,
    ],
    legenda: `Faltou refri, faltou cerveja, faltou aquela Coca gelada pra brindar? 🥂

A Mio fica aberta 24h, inclusive na virada. É só descer e voltar antes da contagem regressiva.

Feliz 2027 pra todo mundo! Que o ano novo venha leve, gelado e com geladeira sempre cheia. 💛

#anonovo #reveillon #mioexpress #condominio #saojosedoscampos #jacarei
Beba com moderação. Venda proibida para menores de 18 anos.`,
  },
];

const only = process.argv[2];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
for (const post of POSTS.filter((p) => !only || p.id.startsWith(only))) {
  const dir = join(OUT, post.id);
  mkdirSync(dir, { recursive: true });
  const slides = post.slides();
  for (let i = 0; i < slides.length; i++) {
    const html = join(dir, ".slide.html");
    writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${CSS}</style><body>${slides[i]}</body>`);
    await page.goto("file://" + html);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(150);
    await page.screenshot({ path: join(dir, `${String(i + 1).padStart(2, "0")}.png`) });
  }
  writeFileSync(join(dir, "legenda.txt"), post.legenda + "\n");
  console.log(post.id, slides.length, "slides");
}
await browser.close();
