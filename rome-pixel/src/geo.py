#!/usr/bin/env python3
"""Pixel map masks (360x270) of the Mediterranean: land (Natural Earth 50m, public domain) + rivers + approximate, illustrative
Roman extents per era -> page/map/<layer>.png (white = inside) and page/map/meta.json (projection)."""
import json, os
from PIL import Image, ImageDraw
from shapely.geometry import shape, box, Polygon, Point
from shapely.ops import unary_union
NE = '/tmp/claude-0/s/116584757517/scratchpad/ne'; W, H = 360, 270; LON0, LAT1 = -11, 57; K = .766; S = W / ((50 - LON0) * K)
pr = lambda lon, lat: ((lon - LON0) * K * S, (LAT1 - lat) * S)
os.makedirs('page/map', exist_ok=True)
Bx = box(-13, 20, 52, 59)
land = unary_union([shape(f['geometry']).intersection(Bx) for f in json.load(open(f'{NE}/ne_50m_land.geojson'))['features'] if f['geometry'] and shape(f['geometry']).intersects(Bx)])
def raster(g, name):
    im = Image.new('L', (W, H), 0); d = ImageDraw.Draw(im)
    gs = [g] if g.geom_type == 'Polygon' else list(getattr(g, 'geoms', []))
    for p in gs:
        if p.geom_type != 'Polygon' or p.is_empty: continue
        d.polygon([pr(x, y) for x, y in p.exterior.coords], fill=255)
        for h in p.interiors: d.polygon([pr(x, y) for x, y in h.coords], fill=0)
    im.save(f'page/map/{name}.png'); return im
raster(land, 'land')
P = Polygon
italy = P([(7.4, 44.4), (12.4, 44.4), (14.2, 42.6), (18.9, 40.6), (18.9, 39.5), (16.3, 37.8), (15.6, 37.95), (15.3, 38.4), (13.5, 40.6), (11.2, 41.9), (9.9, 43.1), (7.4, 43.8)])
sicily = box(12, 36.5, 15.7, 38.35); sardcors = box(8, 38.8, 9.9, 43.1); cisalp = box(6.8, 43.8, 13.8, 46.6)
tunisia = P([(8.2, 37.6), (11.4, 37.6), (11.4, 34.5), (8.2, 34.5)])
spain_s = P([(-6.5, 36), (-2, 36.5), (0.5, 38.8), (-1, 39.3), (-5, 38), (-7, 37.2)])
hisp146 = P([(-6.5, 36), (-2, 36.5), (3.4, 41.8), (3.2, 42.5), (0, 42.3), (-4, 40), (-7, 38)])
greece = box(19.2, 36.3, 24.6, 41.7)
gaul = P([(-5, 47.5), (-1.5, 43.3), (3.2, 42.4), (7.6, 43.6), (8.3, 47.6), (6.2, 51.9), (2.5, 51.3), (-5, 48.8)])
britain = box(-5.8, 50, 1.9, 55.2); iberia = box(-10, 36, 3.4, 43.9)
danube = P([(6, 43.5), (8.3, 47.6), (13, 48.2), (17, 48.1), (19, 47.7), (22.5, 44.6), (28.8, 45.2), (29.7, 45), (28, 41.3), (26, 40.3), (19, 39.5), (13, 41)])
dacia = box(20.8, 44.2, 27.5, 48); greece_all = box(19, 34.8, 27, 42)
anatolia = P([(26, 40.3), (41, 41.3), (44, 40), (41, 37), (36, 36), (26, 36.5)]); anat_w = P([(26, 40.3), (33, 41.5), (34, 36.2), (26, 36.5)])
levant = P([(34.2, 31), (36, 37), (39, 37.2), (38.5, 33), (35, 29.3)]); meso = P([(38, 37.6), (48.6, 37.6), (48.6, 29), (38, 31)])
nafrica = P([(-10, 35.9), (-6, 35.9), (10, 37.4), (11.5, 33.3), (20, 30.4), (25, 31.8), (33, 31.4), (33, 24), (31, 24), (29.5, 30.5), (20, 29.5), (10, 31), (-2, 33), (-10, 31.5)])
egypt = P([(25, 31.8), (33, 31.4), (34.5, 31), (33, 24), (31, 24), (29.5, 30.5), (25, 30.5)])
cyren = P([(19.5, 30.2), (25, 31.8), (25, 30.5), (20, 29.5)])
peak = unary_union([britain, iberia, gaul, danube, dacia, greece_all, anatolia, levant, meso, nafrica, italy, sicily, sardcors, cisalp])
r44 = unary_union([italy, sicily, sardcors, cisalp, iberia.difference(box(-10, 42.5, -5, 44)), gaul, danube.difference(box(13, 44, 30, 49)), greece_all, anat_w, levant,
                   tunisia, cyren, box(14, 39.5, 20, 46.2)])
late = peak.difference(box(20.8, 44.6, 29, 48.5)).difference(meso)
west = late.intersection(box(-13, 20, 19.3, 59)); east = late.intersection(box(19.3, 20, 52, 59))
east476 = east; j555 = unary_union([east, italy, sicily, sardcors, cisalp, tunisia, P([(-1, 37), (8.2, 37.4), (8.2, 34.5), (-1, 35)]), P([(-5.6, 36), (-2, 36.5), (0.5, 38.8), (-1, 39), (-5, 37.5)]),
                                    box(13, 44, 19.3, 46.5)])
b1453 = unary_union([Point(28.95, 41.02).buffer(.6), P([(21.6, 38.2), (23.2, 38.2), (23.2, 36.4), (21.6, 36.4)])])
gallicE = unary_union([gaul, britain, iberia]); palmyra = unary_union([egypt, levant, P([(33, 41.5), (41, 41.3), (41, 37), (34, 36.2)])])
rome509 = Point(12.5, 41.9).buffer(.7)
carth264 = unary_union([tunisia, spain_s, box(12, 37, 13.2, 38.3), box(8, 38.8, 9.9, 41.3), P([(11.4, 33.4), (19.6, 30.3), (11.4, 34.5)])])
L = dict(rome509=rome509, r264=italy, carth264=carth264, r146=unary_union([italy, sicily, sardcors, cisalp, tunisia, hisp146, greece]), gaul=gaul, r44=r44, r117=peak,
         gallic=gallicE.intersection(late), palmyra=palmyra, r395w=west, r395e=east, r476e=east476, r555=j555, r1453=b1453)
for k, g in L.items(): raster(g.intersection(land), k)
# rivers as polylines (projected), selected
riv = {}
for f in json.load(open(f'{NE}/ne_10m_rivers_lake_centerlines.geojson'))['features']:
    n = (f['properties'].get('name') or ''); g = f['geometry'] and shape(f['geometry'])
    if n in ('Tiber', 'Tevere', 'Danube', 'Rhine', 'Nile', 'Rhône', 'Po', 'Euphrates', 'Tigris') and g and g.intersects(Bx):
        gs = [g] if g.geom_type == 'LineString' else list(g.geoms)
        riv.setdefault(n, []).extend([[[round(c, 1) for c in pr(x, y)] for x, y in l.simplify(.05).coords] for l in gs])
json.dump(dict(w=W, h=H, lon0=LON0, lat1=LAT1, k=K, s=S, rivers=riv), open('page/map/meta.json', 'w'))
print('layers', list(L), 'rivers', {k: len(v) for k, v in riv.items()})
