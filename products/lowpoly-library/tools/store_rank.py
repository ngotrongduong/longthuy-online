"""Weekly Creator Store check that needs no sign-in: for sale, price, votes, search rank.

Run: python products/lowpoly-library/tools/store_rank.py
Reads the packs table of ../STORE.md. Rank = place among the first 60 results of the public Toolbox search
(default sort), "-" when not there. It does not show sales: those are only on the signed-in dashboard.
"""
import json
import re
import time
import urllib.parse
import urllib.request
from pathlib import Path

API = "https://apis.roblox.com/toolbox-service/v1/"
STORE = Path(__file__).resolve().parent.parent / "STORE.md"


def get(path):
    with urllib.request.urlopen(API + path, timeout=30) as r:
        return json.load(r)


def search(keyword):
    ids, cursor = [], ""
    for _ in range(2):
        q = urllib.parse.urlencode({"keyword": keyword, "limit": 30, "cursor": cursor})
        page = get("marketplace/10?" + q)
        ids += [d["id"] for d in page["data"]]
        cursor = page.get("nextPageCursor")
        time.sleep(0.5)
        if not cursor:
            break
    return ids


def rank(asset_id, ids):
    return str(ids.index(asset_id) + 1) if asset_id in ids else "-"


packs = []
for line in STORE.read_text(encoding="utf-8").splitlines():
    cells = [c.strip() for c in line.split("|")]
    if len(cells) > 6 and re.fullmatch(r"\d{14,16}", cells[5]):
        packs.append((int(cells[5]), cells[2]))

details = {}
for i in range(0, len(packs), 20):
    ids = ",".join(str(p[0]) for p in packs[i:i + 20])
    for d in get("items/details?assetIds=" + ids)["data"]:
        details[d["asset"]["id"]] = d

print("for sale | USD | votes | rank 'low poly <kind>' | rank '<kind>' | title")
for asset_id, title in packs:
    d = details.get(asset_id)
    if not d:
        print("MISSING", asset_id, title)
        continue
    fiat = d.get("fiatProduct") or {}
    q = (fiat.get("purchasePrice") or {}).get("quantity") or {}
    price = q.get("significand", 0) * 10 ** q.get("exponent", 0)
    kind = re.sub(r"Low Poly | Pack.*| Bundle.*|,.*", "", title).split(" & ")[0].lower()
    print(fiat.get("purchasable"), f"{price:.2f}", d["voting"]["voteCount"],
          rank(asset_id, search("low poly " + kind)), rank(asset_id, search(kind)), title, sep=" | ")
