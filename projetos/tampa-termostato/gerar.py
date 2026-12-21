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
MODO = sys.argv[4] if len(sys.argv) > 4 else "parafuso"  # parafuso | vhb (sem orelhas) | gabarito (só a borda) | rasa (capa curta que veste só a frente do ressalto)
if MODO == "rasa" and len(args) < 3:
    PROF = 33.0  # 20 mm vestindo o ressalto + 13 mm acima dele (o botão passa 7 mm do ressalto) # vão interno: quanto o ressalto + botão saem da geladeira, + folga (A CONFIRMAR)
FOLGA = 1.0 if MODO == "rasa" else 2.0  # folga em volta do ressalto, de cada lado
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
if MODO == "gabarito":
    peca = (cap(ce, he).extrude(6) - cap(ci, hi).extrude(6)) + aba
for x, y in (pos if MODO == "parafuso" else []):
    furo = Manifold.cylinder(ABA_ESP + 2, FURO / 2, FURO / 2, 48).translate((x, y, -1))
    escareado = Manifold.cylinder(2.0, FURO / 2, CAB / 2, 48).translate((x, y, ABA_ESP - 2.0 + 0.01))
    peca = peca - furo - escareado

m = peca.to_mesh()
tm = trimesh.Trimesh(vertices=m.vert_properties[:, :3], faces=m.tri_verts)
# imprime de frente para baixo (sem suporte): vira a peça
tm.apply_transform(trimesh.transformations.rotation_matrix(np.pi, [1, 0, 0]))
tm.apply_translation(-tm.bounds[0])
nome = {"parafuso": "tampa-termostato", "vhb": "tampa-termostato-vhb", "gabarito": "gabarito-encaixe", "rasa": "tampa-termostato-rasa"}[MODO]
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
