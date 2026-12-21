#!/usr/bin/env python3
"""Refresh the compressed overview from editable GeoJSON and atlas styles."""
import argparse
from pathlib import Path
import gzip
import json

cli=argparse.ArgumentParser(description=__doc__)
cli.add_argument("--root", type=Path, default=Path("."))
a=cli.parse_args()
root=a.root
def read(p):
    return json.loads((root/p).read_text(encoding="utf-8"))
bundle={}
for filename in ("atlas-style.json","atlas-labels-style.json"):
    for source in read(filename)["sources"].values():
        if source["type"]!="geojson":
            continue
        name=source["data"].removeprefix("./")
        if name in bundle:
            continue
        data=read(name)
        if name=="data/context/water.geojson":
            data["features"]=[f for f in data["features"] if f["properties"].get("water_class")=="major"]
            if not data["features"]:
                raise ValueError("No major regional water polygons; cannot build the Volga overview")
        bundle[name]=data
editorial="data/atlas-en-names.json"
if (root/editorial).is_file():
    bundle[editorial]=read(editorial)
output=root/"data/atlas-web/overview-v1.json.gz"
output.parent.mkdir(parents=True,exist_ok=True)
output.write_bytes(gzip.compress(json.dumps(bundle,separators=(",",":"),ensure_ascii=False).encode(),compresslevel=9,mtime=0))
print(output,output.stat().st_size,"bytes")
