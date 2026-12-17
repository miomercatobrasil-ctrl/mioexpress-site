# 4 cartões por folha A4 (95% de 10×15 = 9,5×14,25 cm), página 1 = frentes, página 2 = versos, com marcas de corte.
# Uso: python3 marketing/natal/a4.py → marketing/natal/cartao-sindico-a4.pdf (+ -frentes.pdf e -versos.pdf, 6 folhas cada)
from PIL import Image, ImageDraw
from pathlib import Path
D = Path(__file__).parent
W, H = 2480, 3508  # A4 a 300 dpi
cw, ch = round(1181 * .95), round(1772 * .95)
x0, y0 = (W - 2 * cw) // 2, (H - 2 * ch) // 2
def pagina(png):
    c = Image.open(D / png).convert("RGB").resize((cw, ch), Image.LANCZOS)
    pg = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(pg)
    for i in range(2):
        for j in range(2): pg.paste(c, (x0 + i * cw, y0 + j * ch))
    L = 40  # marcas de corte nas margens
    for x in (x0, x0 + cw, x0 + 2 * cw):
        d.line([(x, y0 - L - 8), (x, y0 - 8)], fill="black", width=2); d.line([(x, y0 + 2 * ch + 8), (x, y0 + 2 * ch + L + 8)], fill="black", width=2)
    for y in (y0, y0 + ch, y0 + 2 * ch):
        d.line([(x0 - L - 8, y), (x0 - 8, y)], fill="black", width=2); d.line([(x0 + 2 * cw + 8, y), (x0 + 2 * cw + L + 8, y)], fill="black", width=2)
    return pg
a, b = pagina("cartao-sindico.png"), pagina("cartao-sindico-verso.png")
a.save(D / "cartao-sindico-a4.pdf", save_all=True, append_images=[b], resolution=300)
# 21 síndicos: 6 folhas de cada (24 cartões, 3 de reserva). Frentes no papel de foto, versos em outro papel, depois cola.
N = 6
import subprocess, tempfile
for nome, pg in (("frentes", a), ("versos", b)):
    t = Path(tempfile.mkdtemp()) / "p.pdf"; pg.save(t, resolution=300)
    subprocess.run(["pdfunite", *[str(t)] * N, str(D / f"cartao-sindico-a4-{nome}.pdf")], check=True)

# Frente e verso automático (virar pela borda longa): F, V, F, V... = 6 folhas, 12 páginas.
# A grade é centralizada e os 4 cartões são iguais, então o verso cai certinho atrás da frente.
for nome, verso in (("duplex", b), ("duplex-verso-branco", pagina("cartao-sindico-verso-branco.png"))):
    tf = Path(tempfile.mkdtemp()); fa, fb = tf / "f.pdf", tf / "v.pdf"
    a.save(fa, resolution=300); verso.save(fb, resolution=300)
    subprocess.run(["pdfunite", *[str(fa), str(fb)] * N, str(D / f"cartao-sindico-a4-{nome}.pdf")], check=True)
