"""Build static birthplace search shards from official GeoNames CC BY 4.0 data.

No player data is involved. Run in checked release or local development.
Accept --input-dir for repeatable offline builds using the original source files.
"""
import argparse
import hashlib
import io
import json
import math
import pathlib
import shutil
import tempfile
import unicodedata
import urllib.request
import zipfile

BASE = "https://download.geonames.org/export/dump/"
FILES = ("cities500.zip", "admin1CodesASCII.txt", "admin2Codes.txt", "countryInfo.txt")
def fold(s):
    s = unicodedata.normalize("NFKD", s).lower()
    return " ".join("".join(ch if ch.isalnum() else " " for ch in s if not unicodedata.category(ch).startswith("M")).split())
def bucket(q):
    h = 0
    for c in fold(q)[:2]:
        h = (h * 31 + ord(c)) & 255
    return f"{h:02x}"
def download(dest):
    for name in FILES:
        if (dest / name).is_file():
            continue
        req = urllib.request.Request(BASE + name, headers={"User-Agent": "WhereStarsHatch/1.0 static gazetteer build (GeoNames attribution)"})
        for attempt in range(3):
            try:
                with urllib.request.urlopen(req, timeout=120) as response, (dest / name).open("wb") as out:
                    shutil.copyfileobj(response, out)
                break
            except (OSError, urllib.error.URLError):
                (dest / name).unlink(missing_ok=True)
                if attempt == 2:
                    raise
def table(path, name_index=1):
    result = {}
    for line in path.read_text(encoding="utf-8").splitlines():
        if line and not line.startswith("#"):
            fields = line.split("\t")
            if len(fields) > name_index:
                result[fields[0]] = fields[name_index]
    return result
def build(source, output, minimum=100000):
    regions = table(source / "admin1CodesASCII.txt")
    districts = table(source / "admin2Codes.txt")
    countries = table(source / "countryInfo.txt", 4)
    if minimum and (len(regions) < 1000 or len(countries) < 200):
        raise ValueError("Incomplete GeoNames administrative tables")
    shards = {f"{i:02x}": [] for i in range(256)}
    count, skipped = 0, 0
    covered = set()
    with zipfile.ZipFile(source / "cities500.zip") as archive:
        with archive.open("cities500.txt") as member:
            for line in io.TextIOWrapper(member, encoding="utf-8"):
                f = line.rstrip("\r\n").split("\t")
                if len(f) != 19:
                    raise ValueError("Malformed GeoNames row")
                if f[6] != "P":
                    continue
                id_, name, ascii_name = f[:3]
                country, admin1, admin2 = f[8], f[10], f[11]
                tz = f[17]
                lat, lon = float(f[4]), float(f[5])
                if not name or not tz or not country or not math.isfinite(lat) or not math.isfinite(lon) or abs(lat)>90 or abs(lon)>180:
                    skipped += 1
                    continue
                region = regions.get(country+"."+admin1, "")
                district = districts.get(country+"."+admin1+"."+admin2, "")
                country_name = countries.get(country, country)
                # The primary and ASCII names and supplied alternate spellings
                # are indexed. Avoid huge malformed alternate strings.
                aliases = {fold(a) for a in [name, ascii_name, *f[3].split(",")] if 0 < len(a) <= 160}
                groups = {}
                for a in aliases:
                    if len(a) >= 2:
                        groups.setdefault(bucket(a), []).append(a)
                if not groups:
                    skipped += 1
                    continue
                for key, names in groups.items():
                    row = [int(id_), name, region, country_name, lat, lon, tz, int(f[14] or 0), sorted(names), country+" "+admin1, district]
                    shards[key].append(row)
                count += 1
                covered.add(country)
    if count < minimum or (minimum and len(covered) < 200):
        raise ValueError(f"Incomplete populated-place coverage: {count}, {len(covered)} countries")
    output.mkdir(parents=True, exist_ok=True)
    sizes = {}
    for key, rows in shards.items():
        rows.sort(key=lambda r: r[0])
        data = json.dumps(rows, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
        if len(data) >= 25 * 1024 * 1024:
            raise ValueError(f"Shard {key} exceeds the static asset size limit")
        (output / (key + ".json")).write_bytes(data)
        sizes[key] = len(data)
    manifest = {
        "schema": 1, "source": "GeoNames", "license": "CC BY 4.0",
        "attribution": "https://www.geonames.org/", "license_url": "https://creativecommons.org/licenses/by/4.0/",
        "adaptation": "Populated places, regions and alternate names normalized into static search shards",
        "inputs": {n: {"url": BASE+n, "sha256": hashlib.sha256((source/n).read_bytes()).hexdigest()} for n in FILES},
        "places": count, "countries": len(covered), "skipped": skipped, "shards": len(shards), "max_shard_bytes": max(sizes.values())
    }
    (output / "manifest.json").write_text(json.dumps(manifest, indent=2)+"\n", encoding="utf-8")
    print(json.dumps(manifest, indent=2))
    return manifest
def main():
    p = argparse.ArgumentParser()
    p.add_argument("--output", type=pathlib.Path, required=True)
    p.add_argument("--input-dir", type=pathlib.Path)
    args = p.parse_args()
    if args.input_dir:
        build(args.input_dir, args.output)
    else:
        with tempfile.TemporaryDirectory() as tmp:
            source=pathlib.Path(tmp)
            download(source)
            build(source,args.output)
if __name__ == "__main__":
    main()
