#!/usr/bin/env python3
"""Mediterranean land (Natural Earth 50m, public domain) + approximate (illustrative) Roman extents -> page/geo.json"""
import json
from shapely.geometry import shape, box, Polygon
from shapely.ops import unary_union
NE = '/tmp/claude-0/s/116584757517/scratchpad/ne'; B = box(-12, 22, 50, 58)
land = unary_union([shape(f['geometry']).intersection(B) for f in json.load(open(f'{NE}/ne_50m_land.geojson'))['features'] if f['geometry'] and shape(f['geometry']).intersects(B)])
P = lambda pts: Polygon(pts)
def polys(g, tol=.06):
    g = g.simplify(tol); gs = [g] if g.geom_type == 'Polygon' else list(getattr(g, 'geoms', []))
    return [[[round(x, 2), round(y, 2)] for x, y in p.exterior.coords] for p in gs if p.geom_type == 'Polygon' and p.area > .02]
italy = P([(7.4, 44.4), (12.4, 44.4), (14.2, 42.6), (18.9, 40.6), (18.9, 39.5), (16.3, 37.8), (15.6, 37.95), (15.3, 38.4), (13.5, 40.6), (11.2, 41.9), (9.9, 43.1), (7.4, 43.8)])
sicily = box(12, 36.5, 15.7, 38.35); sardcors = box(8, 38.8, 9.9, 43.1)
carth = P([(8.2, 37.6), (11.4, 37.6), (11.4, 34.5), (8.2, 34.5)])
hisp146 = P([(-6.5, 36), (-2, 36.5), (3.4, 41.8), (3.2, 42.5), (0, 42.3), (-4, 40), (-7, 38)])
greece = box(19.2, 36.3, 24.6, 41.7); cisalp = box(6.8, 43.8, 13.8, 46.6)
r146 = unary_union([italy, sicily, sardcors, carth, hisp146, greece, cisalp])
peak = unary_union([
    box(-5.8, 50, 1.9, 55.2), box(-10, 36, 3.4, 43.9),                       # Britain, Iberia
    P([(-5, 47.5), (-1.5, 43.3), (3.2, 42.4), (7.6, 43.6), (8.3, 47.6), (6.2, 51.9), (2.5, 51.3), (-5, 48.8)]),   # Gaul to Rhine
    P([(6, 43.5), (8.3, 47.6), (13, 48.2), (17, 48.1), (19, 47.7), (22.5, 44.6), (28.8, 45.2), (29.7, 45), (28, 41.3), (26, 40.3), (19, 39.5), (13, 41)]),  # Alps-Danube
    box(20.8, 44.2, 27.5, 48), box(19, 34.8, 27, 42), P([(26, 40.3), (41, 41.3), (44, 40), (41, 37), (36, 36), (26, 36.5)]),   # Dacia, Greece, Anatolia
    P([(34.2, 31), (36, 37), (41, 37.5), (48.5, 31), (47.5, 29.5), (39, 32), (35, 29.3)]),   # Levant + Mesopotamia (briefly)
    P([(-10, 35.9), (-6, 35.9), (10, 37.4), (11.5, 33.3), (20, 30.4), (25, 31.8), (33, 31.4), (33, 24), (31, 24), (29.5, 30.5), (20, 29.5), (10, 31), (-2, 33), (-10, 31.5)]),   # N Africa + Egypt
    italy, sicily, sardcors, cisalp, box(9.5, 39.3, 9.9, 41) ])
late = peak.difference(box(20.8, 44.6, 29, 48.5)).difference(P([(38, 37.6), (48.6, 37.6), (48.6, 29), (38, 29)]))
west = late.intersection(box(-12, 22, 19.3, 58)); east = late.intersection(box(19.3, 22, 50, 58))
out = dict(bbox=[-12, 22, 50, 58], land=polys(land, .04),
           reg={k: polys(v.intersection(land)) for k, v in dict(italy=italy.intersection(land), carth=carth, r146=r146, peak=peak, west=west, east=east).items()})
json.dump(out, open('page/geo.json', 'w'), separators=(',', ':'))
print({k: len(v) for k, v in out['reg'].items()}, len(out['land']), round(len(json.dumps(out)) / 1024), 'KB')
