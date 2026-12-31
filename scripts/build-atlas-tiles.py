#!/usr/bin/env python3
"""Build atlas display PMTiles from the untouched GeoJSON sources using GDAL."""
import argparse
import concurrent.futures
import gzip
import json
import os
from pathlib import Path
import subprocess
import tempfile
import re

BUILDING_FIELDS = frozenset("""
    NAME NAME_EN NAME_RU A_STRT A_HSNMBR A_PLACE BUILDING B_LEVELS levels_manual height_m
    year_built year_relocated year_source year_verified date_relocated relocated_from
    relocation_source series photo featured description description_en source OSM_TYPE OSM_ID
""".split())
ROAD_FIELDS = frozenset("HIGHWAY NAME NAME_EN NAME_RU".split())

def read_geojson_source(source: Path, name: str):
    """Read an editable source, either compressed or unpacked, never ambiguously both."""
    plain = source / f"{name}.geojson"
    packed = source / f"{name}.geojson.gz"
    if plain.exists() and packed.exists():
        raise ValueError(f"Both {plain} and {packed} exist; choose one source before building")
    if packed.is_file():
        with gzip.open(packed, "rt", encoding="utf-8") as stream:
            return json.load(stream)
    return json.loads(plain.read_text(encoding="utf-8"))


def build(name, fields, source, output, english_streets=None):
    data = read_geojson_source(source, name)
    for i, feature in enumerate(data["features"], 1):
        p = {k:v for k,v in (feature.get("properties") or {}).items() if k in fields and v is not None}
        # MapLibre needs the same ID in every tile containing this footprint.
        if name == "roads" and english_streets:
            ru = re.sub(r"\s+", " ", (p.get("NAME_RU") or p.get("NAME") or "").strip())
            if ru in english_streets:
                p["NAME_EN"] = english_streets[ru]
        if name == "buildings":
            p["atlas_id"] = i
        feature["properties"] = p
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        t = Path(temp)
        fn = t/f"{name}.geojson"
        fn.write_text(json.dumps(data, ensure_ascii=False, separators=(",",":")),encoding="utf-8")
        pm = t/output.name
        subprocess.run(["ogr2ogr","-f","PMTiles",str(pm),str(fn),"-oo","DATE_AS_STRING=YES",
            "-nln",name,"-dim","XY","-nlt","PROMOTE_TO_MULTI",
            "-dsco","MINZOOM=10","-dsco","MAXZOOM=16",
            "-dsco","EXTENT=8192","-dsco","MAX_SIZE=5000000","-dsco","MAX_FEATURES=250000",
            "-dsco","SIMPLIFICATION=1","-dsco","SIMPLIFICATION_MAX_ZOOM=0"],check=True)
        os.replace(pm,output)
    print(f"{name}: {len(data['features']):,} source features → {output} ({output.stat().st_size:,} bytes)")

if __name__ == "__main__":
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--source",type=Path,default=Path("data"))
    cli.add_argument("--out",type=Path,default=Path("data/tiles"))
    cli.add_argument("--version",default="v1")
    cli.add_argument("--layers", nargs="+", choices=("buildings", "roads"), default=["buildings", "roads"])
    cli.add_argument("--english-names", type=Path, default=Path("data/atlas-en-names.json"))
    a=cli.parse_args()
    english_streets = (json.loads(a.english_names.read_text(encoding="utf-8"))["streets"]
                       if a.english_names.is_file() else {})
    a.out.mkdir(parents=True,exist_ok=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        tasks=[pool.submit(build,name,fields,a.source,a.out/f"{name}-{a.version}.pmtiles",english_streets)
            for name,fields in (("buildings",BUILDING_FIELDS),("roads",ROAD_FIELDS)) if name in a.layers]
        for task in tasks:
            task.result()
