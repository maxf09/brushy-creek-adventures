#!/usr/bin/env python3
"""Turns raw OpenStreetMap data (tools/raw/osm.json) into the compact map the game loads.
To refresh the raw data, run tools/fetch_map.sh first. Map data (c) OpenStreetMap contributors (ODbL)."""
import json, math, os, collections
HERE = os.path.dirname(os.path.abspath(__file__))
els = json.load(open(os.path.join(HERE, 'raw', 'osm.json')))['elements']
LAT0, LON0 = 30.50730725, -97.77215525          # Brushy Creek Lake Park = world origin
KX = math.cos(math.radians(LAT0)) * 111320; KZ = 110540
def xy(n): return round((n['lon'] - LON0) * KX, 1), round(-(n['lat'] - LAT0) * KZ, 1)
def P(g):
    out = []
    for n in g: out += list(xy(n))
    return out
def rings(rel):
    segs = [m['geometry'] for m in rel['members'] if m['type'] == 'way' and m.get('role') != 'inner' and 'geometry' in m]
    k = lambda n: (n['lat'], n['lon']); out = []
    while segs:
        r = segs.pop(0)[:]; changed = True
        while changed and k(r[0]) != k(r[-1]):
            changed = False
            for i, s in enumerate(segs):
                if k(s[0]) == k(r[-1]): r += s[1:]
                elif k(s[-1]) == k(r[-1]): r += s[::-1][1:]
                elif k(s[-1]) == k(r[0]): r = s[:-1] + r
                elif k(s[0]) == k(r[0]): r = s[::-1][:-1] + r
                else: continue
                segs.pop(i); changed = True; break
        out.append(r)
    return out
M = collections.defaultdict(list)
closed = lambda g: len(g) > 3 and g[0] == g[-1]
def cen(p): xs, zs = p[0::2], p[1::2]; return round(sum(xs) / len(xs), 1), round(sum(zs) / len(zs), 1)
# Real park things people mapped one by one: playground equipment, fountains, statues…
PLAY = {'swing': 'swing', 'slide': 'slide', 'structure': 'slide', 'roundabout': 'merry', 'climbingframe': 'climb', 'zipwire': 'zip', 'splash_pad': 'splash'}
def real_kind(t):
    if t.get('playground') in PLAY: return PLAY[t['playground']]
    if t.get('man_made') == 'flagpole': return 'flagpole'
    if t.get('man_made') == 'water_tower': return 'tower'
    if t.get('tourism') == 'artwork' and t.get('artwork_type') in ('statue', 'sculpture'): return 'statue'
    if t.get('amenity') == 'drinking_water': return 'bubbler'
    if t.get('amenity') == 'fountain' and t.get('fountain') != 'splash_pad': return 'bubbler' if t.get('fountain') == 'bubbler' else 'fountain'
    if t.get('amenity') == 'bicycle_repair_station': return 'bikefix'
    if t.get('leisure') == 'bleachers': return 'bleachers'
    return None
def heading(p):                                             # direction of the longest side
    best, ang = 0, 0
    for i in range(0, len(p) - 2, 2):
        dx, dz = p[i + 2] - p[i], p[i + 3] - p[i + 1]; L = math.hypot(dx, dz)
        if L > best: best, ang = L, math.atan2(dz, dx)
    return round(-ang, 2)
plaques = []
for e in els:
    t = e.get('tags', {})
    if e['type'] == 'node':
        x, z = xy(e)
        if t.get('natural') == 'tree': M['trees'] += [x, z]
        elif t.get('amenity') == 'bench': M['benches'] += [x, z]
        elif t.get('leisure') == 'picnic_table' or t.get('tourism') == 'picnic_site': M['picnic'] += [x, z]
        elif t.get('amenity') == 'waste_basket': M['bins'] += [x, z]
        elif t.get('highway') == 'stop': M['stops'] += [x, z]
        elif t.get('leisure') == 'disc_golf_course' or t.get('disc_golf') == 'basket': M['discgolf'] += [x, z]
        elif t.get('leisure') == 'fitness_station': M['fitness'] += [x, z]
        if t.get('tourism') == 'information' and t.get('name'): M['markers'].append(dict(n=t['name'].replace(' Sign', '').replace('State historical marker:', '').strip(), x=x, z=z, h=1 if 'historical' in t['name'] else 0))
        if t.get('name') and (t.get('leisure') in ('playground', 'park') or t.get('amenity') == 'community_centre'): M['labels'].append(dict(n=t['name'], x=x, z=z, k='place'))
        if t.get('historic') == 'memorial' and t.get('memorial') == 'plaque' and t.get('name'): plaques.append(dict(n=t['name'], x=x, z=z, h=1))
        k = real_kind(t)
        if k: M['real'].append(dict(k=k, x=x, z=z, **({'d': t['description']} if t.get('description') else {})))
        continue
    if e['type'] == 'relation':
        for r in rings(e):
            if len(r) < 4: continue
            if t.get('natural') == 'water': M['water'].append(dict(n=t.get('name', ''), p=P(r)))
            elif t.get('leisure') == 'park': M['parks'].append(dict(n=t.get('name', ''), p=P(r)))
        continue
    g = e.get('geometry')
    if not g: continue
    p = P(g); name = t.get('name', '')
    k = real_kind(t)
    if k:                                                   # real park things drawn as areas or lines
        x, z = cen(p[:-2] if closed(g) else p); thing = dict(k=k, x=x, z=z, r=heading(p))
        if k == 'zip':                                      # a line from end to end, or the long side of a mapped area
            if closed(g):
                L = max(16, max(math.hypot(p[i + 2] - p[i], p[i + 3] - p[i + 1]) for i in range(0, len(p) - 2, 2))); a = -thing['r']
                thing.update(x=round(x - math.cos(a) * L / 2, 1), z=round(z - math.sin(a) * L / 2, 1), e=[round(x + math.cos(a) * L / 2, 1), round(z + math.sin(a) * L / 2, 1)])
            else: thing.update(x=p[0], z=p[1], e=[p[-2], p[-1]])
        M['real'].append(thing)
    if 'highway' in t:
        if t.get('area') == 'yes' or t['highway'] in ('proposed', 'construction', 'corridor', 'elevator'): continue
        lanes = t.get('lanes', '')
        M['roads'].append(dict(k=t['highway'], n=name, p=p, b=1 if t.get('bridge') else 0, l=int(lanes) if lanes.isdigit() else 0, o=1 if t.get('oneway') == 'yes' else 0, f=t.get('footway', '')))
    elif 'building' in t and closed(g):
        lv = t.get('building:levels', '')
        M['buildings'].append(dict(p=p, k=t['building'], lv=int(lv) if lv.isdigit() else 0, n=name, a=t.get('amenity', '') or t.get('shop', '') or t.get('leisure', '')))
    elif t.get('natural') == 'water' and closed(g): M['water'].append(dict(n=name, p=p))
    elif t.get('waterway') in ('river', 'stream', 'canal', 'drain'):
        if not t.get('tunnel'): M['streams'].append(dict(k=t['waterway'], n=name, p=p))
    elif t.get('man_made') == 'pier': M['piers'].append(dict(p=p))
    elif 'golf' in t and closed(g): M['golf'].append(dict(k=t['golf'], p=p))
    elif t.get('leisure') in ('park', 'garden', 'golf_course', 'dog_park', 'nature_reserve') and closed(g): M['parks'].append(dict(n=name, p=p, k=t['leisure']))
    elif t.get('natural') in ('wood', 'scrub') and closed(g): M['woods'].append(dict(p=p))
    elif t.get('natural') in ('sand', 'beach') and closed(g): M['sand'].append(dict(p=p))
    elif t.get('landuse') in ('grass', 'meadow', 'recreation_ground', 'flowerbed', 'village_green') and closed(g): M['grass'].append(dict(p=p))
    elif t.get('landuse') == 'forest' and closed(g): M['woods'].append(dict(p=p))
    elif t.get('leisure') == 'pitch' and closed(g): M['pitches'].append(dict(s=t.get('sport', ''), n=name, p=p))
    elif t.get('leisure') == 'playground' and closed(g): M['playgrounds'].append(dict(n=name, p=p))
    elif t.get('amenity') == 'parking' and closed(g): M['parking'].append(dict(p=p))
    elif t.get('leisure') == 'swimming_pool' and closed(g): M['pools'].append(dict(n=name, p=p))
    elif t.get('amenity') == 'shelter' and closed(g): M['shelters'].append(dict(p=p))
    elif t.get('leisure') == 'track' and closed(g): M['pitches'].append(dict(s='athletics', n=name, p=p))
    if name and closed(g) and t.get('amenity') in ('school', 'kindergarten') and 'building' not in t: M['grounds'].append(dict(n=name, k=t['amenity'], p=p))
    if name and closed(g) and (t.get('amenity') in ('community_centre', 'school', 'library', 'fire_station', 'place_of_worship', 'kindergarten') or t.get('leisure') in ('sports_centre', 'fitness_centre')) and 'building' not in t:
        x, z = cen(p); M['labels'].append(dict(n=name, x=x, z=z, k='place'))
known = {m['n'] for m in M['markers']}
M['markers'] += [m for m in plaques if m['n'] not in known]
# Name the trails and creeks only where people really named them.
M['trails'] = sorted({r['n'] for r in M['roads'] if r['n'] and r['k'] in ('footway', 'path', 'cycleway', 'track', 'bridleway')})
seen = set()
for k in ('parks', 'water', 'playgrounds', 'pools'):
    for o in M[k]:
        if o.get('n'):
            x, z = cen(o['p']); M['labels'].append(dict(n=o['n'], x=x, z=z, k='water' if k == 'water' else 'park' if k == 'parks' else 'place'))
for b in M['buildings']:
    if b['n']: x, z = cen(b['p']); M['labels'].append(dict(n=b['n'], x=x, z=z, k='building'))
lab = []
for l in M['labels']:
    key = (l['n'], round(l['x'] / 150), round(l['z'] / 150))
    if key not in seen: seen.add(key); lab.append(l)
M['labels'] = lab
xs = [v for r in M['roads'] for v in r['p'][0::2]]; zs = [v for r in M['roads'] for v in r['p'][1::2]]
M['bounds'] = [math.floor(min(xs)), math.floor(min(zs)), math.ceil(max(xs)), math.ceil(max(zs))]
M['origin'] = [LAT0, LON0]
out = os.path.join(HERE, '..', 'client', 'data', 'map.json')
json.dump(M, open(out, 'w'), separators=(',', ':'))
print('bounds', M['bounds'], 'size', os.path.getsize(out))
print({k: (len(v) if isinstance(v, list) else v) for k, v in M.items()})
for l in M['labels']: print(' ', l['k'], l['n'], l['x'], l['z'])
print(collections.Counter(r['n'] for r in M['roads'] if r['k'] in ('primary', 'secondary', 'tertiary')).most_common(20))
