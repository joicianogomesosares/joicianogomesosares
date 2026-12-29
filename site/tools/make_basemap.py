"""Gera site/src/basemap.js a partir dos arquivos GeoJSON do Natural Earth (escala 1:50m).

Uso: python3 -I site/tools/make_basemap.py <pasta_com_geojson> site/src/basemap.js
"""
import json, math, sys, os

src, out = sys.argv[1], sys.argv[2]
LON0, LON1, LAT0, LAT1 = 8.0, 62.0, 8.0, 46.0
W = 1000.0
K = math.cos(math.radians(30))
H = W * (LAT1 - LAT0) / ((LON1 - LON0) * K)

def proj(lon, lat):
    return ((lon - LON0) * K / ((LON1 - LON0) * K) * W, (LAT1 - lat) / (LAT1 - LAT0) * H)

def ring_d(ring):
    pts, last = [], None
    for lon, lat in ring:
        x, y = proj(lon, lat)
        p = (round(x, 1), round(y, 1))
        if p != last:
            pts.append(p); last = p
    if len(pts) < 3:
        return ""
    return "M" + "L".join(f"{x:g},{y:g}" for x, y in pts) + "Z"

def line_d(coords):
    pts, last = [], None
    for lon, lat in coords:
        x, y = proj(lon, lat)
        p = (round(x, 1), round(y, 1))
        if p != last:
            pts.append(p); last = p
    return "M" + "L".join(f"{x:g},{y:g}" for x, y in pts) if len(pts) > 1 else ""

def in_box(coords, pad=6):
    return any(LON0 - pad <= c[0] <= LON1 + pad and LAT0 - pad <= c[1] <= LAT1 + pad for c in coords)

def polys(geom):
    if geom["type"] == "Polygon":
        return [geom["coordinates"]]
    if geom["type"] == "MultiPolygon":
        return geom["coordinates"]
    return []

def lines(geom):
    if geom["type"] == "LineString":
        return [geom["coordinates"]]
    if geom["type"] == "MultiLineString":
        return geom["coordinates"]
    return []

land = json.load(open(os.path.join(src, "ne_50m_land.geojson")))
land_d = []
for f in land["features"]:
    for poly in polys(f["geometry"]):
        if in_box(poly[0]):
            land_d.append("".join(ring_d(r) for r in poly))

lakes = json.load(open(os.path.join(src, "ne_50m_lakes.geojson")))
lake_out = []
for f in lakes["features"]:
    for poly in polys(f["geometry"]):
        if in_box(poly[0], 0):
            lake_out.append({"name": f["properties"].get("name") or "", "d": "".join(ring_d(r) for r in poly)})

ALIAS = {"Tigris": "Tigre", "Dicle": "Tigre", "Euphrates": "Eufrates", "Firat": "Eufrates", "Al Furat": "Eufrates",
         "Shatt al Arab": "Chatt al-Arab", "Nile": "Nilo", "Damietta Branch": "Nilo", "Rosetta Branch": "Nilo",
         "Jordan": "Jordão", "Abay": "Nilo Azul", "El Bahr el Azraq": "Nilo Azul", "El Bahr el Abyad": "Nilo Branco",
         "Bahr el Jebel": "Nilo Branco", "Atbara": "Atbara"}
rivers = json.load(open(os.path.join(src, "ne_50m_rivers_lake_centerlines.geojson")))
riv = {}
names_seen = set()
for f in rivers["features"]:
    name = f["properties"].get("name") or ""
    for ln in lines(f["geometry"]):
        if in_box(ln, 0):
            names_seen.add(name)
            if name in ALIAS:
                riv.setdefault(ALIAS[name], []).append(line_d(ln))

data = {
    "width": W, "height": round(H, 1),
    "bbox": [LON0, LAT0, LON1, LAT1], "k": K,
    "land": "".join(land_d),
    "lakes": lake_out,
    "rivers": [{"name": n, "d": "".join(v)} for n, v in sorted(riv.items())],
}
js = ("/* Mapa-base gerado a partir do Natural Earth (domínio público). Não editar: use site/tools/make_basemap.py */\n"
      "window.BASEMAP = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
      "window.BASEMAP.project = function(lon, lat){var b=window.BASEMAP;"
      "return [(lon-b.bbox[0])/(b.bbox[2]-b.bbox[0])*b.width,(b.bbox[3]-lat)/(b.bbox[3]-b.bbox[1])*b.height];};\n")
open(out, "w").write(js)
print("tamanho", len(js), "rios", [r["name"] for r in data["rivers"]], "lagos", [l["name"] for l in lake_out][:40])
print("outros rios na região:", sorted(n for n in names_seen if n)[:80])
