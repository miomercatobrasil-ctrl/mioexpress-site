# Tampa anti-criança do termostato da geladeira Metalfrio VF55 (impressão 3D).
# Caixa em formato de cápsula que cobre todo o ressalto do botão e é presa com 2 parafusos
# (ou fita VHB): para mexer no botão, só tirando a tampa.
# Uso: python3 projetos/tampa-termostato/gerar.py [comprimento] [altura] [profundidade]  (mm)
# Saída: tampa-termostato.stl e preview.png nesta pasta.
import sys
from pathlib import Path
import numpy as np
import trimesh
from manifold3d import CrossSection, Manifold

D = Path(__file__).parent
args = [float(a) for a in sys.argv[1:4]]
L = args[0] if len(args) > 0 else 190.0   # comprimento do ressalto (medido: 19 cm)
H = args[1] if len(args) > 1 else 57.0    # altura do ressalto (medido: 5,7 cm)
PROF = args[2] if len(args) > 2 else 57.0 # vão interno: ressalto sai 4,4 cm e a ponta do botão 5,1 cm da lataria (foto do Diogo, 21/12) + folga
MODO = sys.argv[4] if len(sys.argv) > 4 else "parafuso"  # parafuso | vhb (sem orelhas) | gabarito (só a borda) | rasa (capa curta que veste só a frente do ressalto) | botao (rente ao ressalto, com cúpula só no botão)
if MODO == "rasa" and len(args) < 3:
    PROF = 33.0  # 20 mm vestindo o ressalto + 13 mm acima dele (o botão passa 7 mm do ressalto) # vão interno: quanto o ressalto + botão saem da geladeira, + folga (A CONFIRMAR)
FOLGA = 1.0 if MODO in ("rasa", "botao") else 2.0  # folga em volta do ressalto, de cada lado
PAREDE = 2.6     # espessura da parede
TOPO = 3.0       # espessura da frente
ABA = 5.0        # aba de apoio em volta (área para fita VHB)
ABA_ESP = 3.0    # espessura da aba
ORELHA = 12.0    # orelhas para os parafusos (em cima e embaixo, perto das pontas, para caber em mesa de 220 mm)
FURO = 4.0       # parafuso 3,5 mm (autoatarraxante)
CAB = 8.0        # diâmetro da cabeça escareada

def capsula(c, h):
    r = h / 2
    return CrossSection.circle(r, 96).translate((-(c / 2 - r), 0)) + CrossSection.circle(r, 96).translate((c / 2 - r, 0))

def cap(c, h):
    r = h / 2
    a = CrossSection.circle(r, 96).translate((-(c / 2 - r), 0))
    b = CrossSection.circle(r, 96).translate((c / 2 - r, 0))
    return CrossSection.batch_hull([a, b])

ci, hi = L + 2 * FOLGA, H + 2 * FOLGA                 # vão interno
ce, he = ci + 2 * PAREDE, hi + 2 * PAREDE             # externo da caixa
cf, hf = ce + 2 * ABA, he + 2 * ABA                   # aba

caixa = cap(ce, he).extrude(PROF + TOPO) - cap(ci, hi).extrude(PROF)
aba = cap(cf, hf).extrude(ABA_ESP) - cap(ci, hi).extrude(ABA_ESP)
# orelhas: 2 em diagonal (canto superior esquerdo e inferior direito), longe dos ressaltos do meio
xf = ci / 2 - hi / 2            # alinhadas com o centro das pontas arredondadas
yf = hf / 2 + ORELHA / 2 - 2
pos = [(-xf, yf), (xf, -yf)]
orelhas = None
for x, y in pos:
    o = CrossSection.batch_hull([CrossSection.circle(ORELHA / 2 + 1, 64).translate((x, y)),
                                 CrossSection.square((ORELHA + 2, 1)).translate((x - ORELHA / 2 - 1, (hf / 2 - 3) * (1 if y > 0 else -1)))]).extrude(ABA_ESP)
    orelhas = o if orelhas is None else orelhas + o
peca = caixa + aba + orelhas
if MODO == "vhb":
    peca = caixa + aba
if MODO == "rasa":
    peca = caixa
if MODO == "botao":
    # veste o ressalto inteiro até encostar na lataria (mais firme), rente na frente, com uma cúpula só em cima do botão
    # e o logo da Mio em relevo do lado direito.
    # Ressalto sai 4,4 cm da lataria. Botão: 3 cm de diâmetro, sai 1,9 cm da frente do ressalto (Diogo, 23/12; vão de 2,1 cm),
    # centro ~0,4 cm à esquerda do meio (fotos do Diogo, 18 e 21/12).
    VESTE, VAO, BX, BD, BH = 44.0, 2.0, -4.0, 42.0, 21.0   # parede que veste, vão sobre o ressalto, posição/diâmetro/altura do vão do botão
    plano = cap(ce, he).extrude(VESTE + VAO + TOPO) - cap(ci, hi).extrude(VESTE + VAO)
    z0 = VESTE + VAO + TOPO
    r_ext = BD / 2 + PAREDE
    cup_ext = Manifold.batch_hull([Manifold.cylinder(0.1, r_ext + 3, r_ext + 3, 96).translate((BX, 0, z0 - 0.1)),
                                    Manifold.cylinder(0.1, r_ext, r_ext, 96).translate((BX, 0, VESTE + BH + TOPO - 0.1))])
    cup_int = Manifold.cylinder(BH + 0.01, BD / 2, BD / 2, 96).translate((BX, 0, VESTE))
    peca = (plano + cup_ext) - cup_int
    # logo (carrinho + "mio express", sem o "mini mercado", que fica fino demais para imprimir) em relevo de 0,8 mm
    from svgpathtools import svg2paths
    LOGO_W, LOGO_X, RELEVO = 62.0, 58.0, 0.8   # entre a cúpula (vai até x≈23) e a ponta arredondada
    polis, grupos = [], []
    for pth in svg2paths(str(D.parents[1] / "public/brand/logo.svg"))[0]:
        x0, x1, y0, y1 = pth.bbox()
        if x0 > 160 and y0 > 100:
            continue  # "mini mercado"
        g = []
        for sub in pth.continuous_subpaths():
            n = max(24, int(sub.length() * 3))
            g.append([sub.point(t) for t in np.linspace(0, 1, n, endpoint=False)])
        grupos.append(g); polis += g
    allp = np.concatenate([np.array(q) for q in polis])
    esc = LOGO_W / (allp.real.max() - allp.real.min())
    cx, cy = (allp.real.max() + allp.real.min()) / 2, (allp.imag.max() + allp.imag.min()) / 2
    logo = CrossSection()
    for g in grupos:  # cada letra com seus furos; acerta o sentido do contorno (regra "positiva" do manifold)
        cs = [[((z.real - cx) * esc + LOGO_X, -(z.imag - cy) * esc) for z in q] for q in g]
        a = CrossSection(cs)
        if a.area() < 1e-6:
            a = CrossSection([c[::-1] for c in cs])
        logo = logo + a
    peca = peca + logo.extrude(RELEVO + 0.1).translate((0, 0, z0 - 0.1))
    # a lataria é inclinada: o ressalto sai 4,4 cm em cima e 3 cm embaixo (fotos de lado do Diogo, 23/12; o vão começa logo abaixo).
    # A boca da tampa é cortada na mesma inclinação para encostar na lataria em cima e embaixo.
    VESTE_BAIXO = 30.0
    k = (VESTE - VESTE_BAIXO) / he
    nrm = np.array([0.0, k, 1.0]); nrm /= np.linalg.norm(nrm)
    peca = peca.trim_by_plane(tuple(nrm), float(k * he / 2 / np.linalg.norm([0, k, 1])))
    # 2 abas (ganchos) que entram no vão logo abaixo do ressalto. Pela foto de frente do Diogo (escala: 19 cm):
    # o vão tem ~8-9 mm de abertura e uma divisória de ~2,5 cm bem embaixo do botão, por isso uma aba de cada lado.
    # Aba de 1,8 mm + dente de 2,2 mm (rampa na ponta). Se alguma não entrar, corta com alicate.
    ABA_L, ABA_ESP, ABA_ENTRA, DENTE = 25.0, 1.8, 8.0, 2.2
    z_boca = k * he  # altura da boca embaixo (onde a tampa encosta na lataria)
    y0 = -he / 2
    zt = z_boca - ABA_ENTRA  # ponta da aba
    for cx in (BX - 45.0, BX + 40.0):
        aba = Manifold.cube((ABA_L, ABA_ESP, ABA_ENTRA + 4)).translate((cx - ABA_L / 2, y0, zt))
        dente = Manifold.batch_hull([Manifold.cube((ABA_L, 0.01, 0.5)).translate((cx - ABA_L / 2, y0 + ABA_ESP - 0.01, zt)),
                                     Manifold.cube((ABA_L, DENTE, 1.0)).translate((cx - ABA_L / 2, y0 + ABA_ESP - 0.01, zt + 3.5))])
        peca = peca + aba + dente  # trava atrás da borda do vão
if MODO == "gabarito":
    peca = (cap(ce, he).extrude(6) - cap(ci, hi).extrude(6)) + aba
for x, y in (pos if MODO == "parafuso" else []):
    furo = Manifold.cylinder(ABA_ESP + 2, FURO / 2, FURO / 2, 48).translate((x, y, -1))
    escareado = Manifold.cylinder(2.0, FURO / 2, CAB / 2, 48).translate((x, y, ABA_ESP - 2.0 + 0.01))
    peca = peca - furo - escareado

m = peca.to_mesh()
tm = trimesh.Trimesh(vertices=m.vert_properties[:, :3], faces=m.tri_verts)
# imprime de frente para baixo (sem suporte): vira a peça. A "botao" imprime de boca para baixo (logo e cúpula para cima).
if MODO != "botao":
    tm.apply_transform(trimesh.transformations.rotation_matrix(np.pi, [1, 0, 0]))
else:  # deita de lado, na parede de baixo (a aba fica apoiada na mesa)
    tm.apply_transform(trimesh.geometry.align_vectors([0, -1, 0], [0, 0, -1]))
tm.apply_translation(-tm.bounds[0])
nome = {"parafuso": "tampa-termostato", "vhb": "tampa-termostato-vhb", "gabarito": "gabarito-encaixe", "rasa": "tampa-termostato-rasa", "botao": "tampa-termostato-botao"}[MODO]
tm.export(D / f"{nome}.stl")
ext = tm.extents
print(f"STL ok: {ext[0]:.1f} x {ext[1]:.1f} x {ext[2]:.1f} mm, volume {tm.volume/1000:.1f} cm3, estanque={tm.is_watertight}")

# preview
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mpl_toolkits.mplot3d.art3d import Poly3DCollection
v = m.vert_properties[:, :3]
fig = plt.figure(figsize=(12, 5), dpi=110)
for i, (el, az, tit) in enumerate([(25, -60, "Frente (lado que fica à vista)"), (-35, -60, "Costas (encaixa no ressalto)")]):
    ax = fig.add_subplot(1, 2, i + 1, projection="3d")
    tri = v[m.tri_verts]
    n = np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]); n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-9
    luz = np.clip(n @ np.array([0.3, -0.5, 0.8]), 0.15, 1)
    cor = np.array([122, 31, 43]) / 255
    ax.add_collection3d(Poly3DCollection(tri, facecolors=[cor * (0.45 + 0.55 * l) for l in luz], linewidths=0))
    ax.set_xlim(-130, 130); ax.set_ylim(-130, 130); ax.set_zlim(-90, 130)
    ax.view_init(el, az); ax.set_axis_off(); ax.set_title(tit)
plt.tight_layout(); plt.savefig(D / f"preview-{nome}.png")
