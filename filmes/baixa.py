"""Baixa os materiais dos filmes (Poly Haven, domínio público CC0) para uma pasta de trabalho fora do repositório.
Uso: python3 baixa.py <pasta>"""
import json, os, sys, urllib.request, concurrent.futures as cf
B = os.path.abspath(sys.argv[1]); API = 'https://api.polyhaven.com/files/'
CEUS = 'kloofendal_48d_partly_cloudy_puresky qwantani_sunrise_puresky qwantani_dawn_puresky belfast_sunset_puresky rosendal_park_sunset_puresky qwantani_dusk_2_puresky qwantani_night_puresky qwantani_moonrise_puresky kloofendal_overcast_puresky wasteland_clouds_puresky kloofendal_misty_morning_puresky kloppenheim_02_puresky table_mountain_2_puresky'.split()
TEX = 'dry_ground_01 mud_cracked_dry_03 aerial_rocks_02 rocky_terrain_02 coast_sand_01 aerial_grass_rock forrest_ground_01 sandy_gravel red_laterite_soil_stones snow_02 rough_linen hessian_230 weathered_brown_planks clay_plaster plaster_brick_01 worn_plaster_wall brown_mud_02 brown_leather bark_willow'.split()
MOD = 'island_tree_01 island_tree_02 tree_small_02 quiver_tree_01 shrub_01 grass_medium_01 grass_bermuda_01 namaqualand_boulder_02 namaqualand_rocks_01 rock_07 vintage_oil_lamp brass_diya_lantern food_apple_01 food_pomegranate_01 fern_02 dead_tree_trunk mountainside namaqualand_cliff_01 stone_01 wooden_bowl_01 boulder_01 dead_quiver_trunk rock_face_01'.split()
def get(u):
    r = urllib.request.Request(u, headers={'User-Agent': 'filmes/1.0'}); return urllib.request.urlopen(r, timeout=120).read()
jobs = []
def add(u, p):
    p = os.path.join(B, p); os.makedirs(os.path.dirname(p), exist_ok=True)
    if not os.path.exists(p): jobs.append((u, p))
def info(a): return a, json.loads(get(API + a))
with cf.ThreadPoolExecutor(12) as ex:
    I = dict(ex.map(info, CEUS + TEX + MOD))
for c in CEUS: add(I[c]['hdri']['4k']['hdr']['url'], 'ceu/%s.hdr' % c)
for t in TEX:
    d = I[t]
    for k, n in (('Diffuse', 'd'), ('nor_gl', 'n'), ('Rough', 'r')):
        if k in d: add(d[k]['2k' if n == 'd' else '1k']['jpg']['url'], 'tex/%s_%s.jpg' % (t, n))
for m in MOD:
    g = I[m]['gltf']['1k']['gltf']; add(g['url'], 'mod/%s/%s' % (m, m + '.gltf'))
    for k, x in g['include'].items(): add(x['url'], 'mod/%s/%s' % (m, k))
def baixa(j):
    try: open(j[1] + '.p', 'wb').write(get(j[0])); os.rename(j[1] + '.p', j[1])
    except Exception as e: return j[1] + ' ' + str(e)
with cf.ThreadPoolExecutor(12) as ex: er = [e for e in ex.map(baixa, jobs) if e]
print(len(jobs), 'arquivos', er)
