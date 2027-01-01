#!/usr/bin/env python3
"""Build small overview markers for indexed landmark profiles (requires GDAL Python bindings)."""
import json
from pathlib import Path
import runpy
from osgeo import ogr

root = Path(__file__).resolve().parents[1]
tile_tools = runpy.run_path(str(root/'scripts/build-atlas-tiles.py'))
fields = tile_tools['BUILDING_FIELDS']
index = json.loads((root/'buildings/index.json').read_text(encoding='utf-8'))
source = tile_tools['read_geojson_source'](root/'data', 'buildings')
features = []
seen = set()
for feature in source['features']:
    props = feature['properties']
    key = f"{props.get('OSM_TYPE')}_{props.get('OSM_ID')}"
    if key not in index:
        continue
    seen.add(key)
    # A multi-building complex can share one overview pin without losing any profile footprint.
    entry = index[key]
    if isinstance(entry, dict) and entry.get('overviewPin') is False:
        continue
    geometry = ogr.CreateGeometryFromJson(json.dumps(feature['geometry']))
    point = json.loads(geometry.PointOnSurface().ExportToJson())
    features.append({'type':'Feature','geometry':point,'properties':{k:v for k,v in props.items() if k in fields and v is not None}})
if seen != set(index):
    raise SystemExit(f"Missing profile footprints: {sorted(set(index)-seen)}")
output = root/'data/landmark-points.geojson'
output.write_text(json.dumps({'type':'FeatureCollection','features':features},ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print(f"{len(features)} overview markers for {len(seen)} indexed footprints, {output.stat().st_size} bytes")
