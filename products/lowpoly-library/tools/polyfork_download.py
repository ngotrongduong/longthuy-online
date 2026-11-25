"""Download every free Polyfork (polyfork.dev) low-poly model, with its motion, into the library.

Usage:  python -I tools/polyfork_download.py <out dir> [workers]
        (out dir = products/lowpoly-library/polyfork)

Per model, in <out>/models/<class>/<id>/:
  <id>.glb            the authored model; its own clips (doors, wheels, rides...) are inside
                      (gltf animations); characters carry Idle, Walk and Run
  <id>.fbx            the same with named materials and its clips, for Roblox/Unity/Blender
  <id>.mjs            the parametric source (Polyfork licence only)
  <id>-params.json    the knobs; <id>-colliders.json the physics hulls (when it has them)
  info.json           the full API record: clips, rigged parts and their ranges, decals, credit, licence
  hero.png            the cover picture
Shared character motion, in <out>/animations/:
  index.json, clips/<name>.json   the 85-clip humanoid library (CC0, Quaternius, Polyfork skeleton)
  rig/<clip>.glb and .fbx         one reference character carrying each clip; every Polyfork humanoid
                                  shares this skeleton, so a clip fits all of them
  modules/*.mjs                   Polyfork's three.js helpers (clips, walk, mixamo, kit, stage, merge)
Plus <out>/catalog.csv, assets.json, kits.json, errors.txt.

Only the public API (no key) and the free download links it names. Safe to run again: files already
there are skipped, so a second run fetches only what failed or what is new.
"""
import csv
import json
import os
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor

SITE = "https://polyfork.dev"
API = SITE + "/api"
UA = {"User-Agent": "asset-library-downloader/1.0"}
RIG_CHARACTER = "traveller-92f20c"
MODULES = ["clips", "walk", "mixamo", "kit", "stage", "merge"]


def get(url, tries=4):
    for n in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=120) as r:
                return r.read()
        except Exception:  # noqa: BLE001 - retry anything, the caller logs the last failure
            if n == tries - 1:
                raise
            time.sleep(3 * (n + 1))


def save(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    body = get(url)
    with open(path + ".part", "wb") as f:
        f.write(body)
    os.replace(path + ".part", path)


def save_json(obj, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=1)


def fetch_all_assets():
    assets, page = [], 1
    while True:
        data = json.loads(get(f"{API}/assets?free=1&per_page=100&page={page}&sort=latest"))
        assets += data["assets"]
        print(f"list page {page}: {len(assets)}/{data['total']}", flush=True)
        if not data["assets"] or len(assets) >= data["total"]:
            return assets
        page += 1
        time.sleep(0.3)


def asset_dir(out, a):
    return os.path.join(out, "models", a.get("class") or "other", a["id"])


def job(out, a):
    d, i, errs = asset_dir(out, a), a["id"], []

    def try_save(kind, url, path):
        try:
            save(url, path)
        except Exception as e:  # noqa: BLE001
            errs.append(f"{i}\t{kind}\t{url}\t{e}")

    info_path = os.path.join(d, "info.json")
    if os.path.exists(info_path):
        with open(info_path, encoding="utf-8") as f:
            info = json.load(f)
    else:
        try:
            info = json.loads(get(f"{API}/assets/{i}"))
            info.pop("access", None)
            save_json(info, info_path)
        except Exception as e:  # noqa: BLE001
            errs.append(f"{i}\tinfo\t\t{e}")
            info = a
    dl = info.get("download") or a["download"]
    try_save("glb", dl["glb"], os.path.join(d, i + ".glb"))
    fbx = (info.get("export_formats") or {}).get("fbx") or {}
    if fbx.get("available"):
        try_save("fbx", fbx["url"], os.path.join(d, i + ".fbx"))
    if dl.get("mjs"):
        try_save("mjs", dl["mjs"], os.path.join(d, i + ".mjs"))
    if info.get("params_url"):
        try_save("params", info["params_url"], os.path.join(d, i + "-params.json"))
    col = ((info.get("physics") or {}).get("collision") or {}).get("colliders_url")
    if col:
        try_save("colliders", col, os.path.join(d, i + "-colliders.json"))
    if a.get("thumbnail"):
        try_save("hero", a["thumbnail"], os.path.join(d, "hero.png"))
    return info, errs


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def animations(out):
    errs = []
    base = os.path.join(out, "animations")
    index = json.loads(get(SITE + "/cdn/anim-index.json"))
    save_json(index, os.path.join(base, "index.json"))
    for m in MODULES:
        try:
            save(f"{SITE}/cdn/{m}.mjs", os.path.join(base, "modules", m + ".mjs"))
        except Exception as e:  # noqa: BLE001
            errs.append(f"module\t{m}\t\t{e}")
    for c in index["clips"]:
        s = slug(c["name"])
        jobs = [("clip", c["url"], os.path.join(base, "clips", s + ".json"))]
        if c.get("in_downloads"):
            q = urllib.parse.quote(c["name"])
            for ext in ("glb", "fbx"):
                jobs.append((ext, f"{SITE}/dl/{RIG_CHARACTER}.{ext}?clip={q}",
                             os.path.join(base, "rig", f"{s}.{ext}")))
        for kind, url, path in jobs:
            try:
                save(url, path)
            except Exception as e:  # noqa: BLE001
                errs.append(f"anim:{c['name']}\t{kind}\t{url}\t{e}")
    print(f"animations: {len(index['clips'])} clips, {len(errs)} errors", flush=True)
    return errs


def main():
    out = os.path.abspath(sys.argv[1])
    workers = int(sys.argv[2]) if len(sys.argv) > 2 else 4
    os.makedirs(out, exist_ok=True)
    assets = fetch_all_assets()
    save_json(assets, os.path.join(out, "assets.json"))
    try:
        save_json(json.loads(get(f"{API}/kits")), os.path.join(out, "kits.json"))
    except Exception as e:  # noqa: BLE001
        print("kits list failed:", e)

    errors = animations(out)
    rows, done = [], 0
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for info, errs in pool.map(lambda a: job(out, a), assets):
            errors += errs
            rows.append(info)
            done += 1
            if done % 50 == 0:
                print(f"models {done}/{len(assets)} (errors so far {len(errors)})", flush=True)

    with open(os.path.join(out, "catalog.csv"), "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(["folder", "class", "title", "triangles", "kit", "size_x_m", "size_y_m", "size_z_m",
                    "has_skeleton", "rigged_parts", "clips", "page", "credit_cc_by"])
        for a in rows:
            s = a.get("size_m") or {}
            clips = ";".join(f"{c['name']}({c.get('seconds')}s)" for c in (a.get("clips") or []))
            w.writerow([f"models/{a.get('class') or 'other'}/{a['id']}", a.get("class"), a.get("title"),
                        a.get("triangles"), a.get("kit") or "", s.get("x"), s.get("y"), s.get("z"),
                        a.get("has_skeleton"), ";".join((a.get("rigged_parts") or {}).keys()), clips,
                        a.get("page"),
                        a.get("credit") or f"{a.get('title')} by Polyfork ({a.get('page')}), CC BY 4.0"])
    with open(os.path.join(out, "errors.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(errors))
    print(f"DONE {done} models, {len(errors)} errors", flush=True)


if __name__ == "__main__":
    main()
