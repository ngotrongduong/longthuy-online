# Low-poly library (Meshy community, CC0)

Started 2026-11-15 on the owner's order: download as many good free low-poly models as possible from Meshy's
community, named and sorted by theme, to build Roblox collections and later sell them as big packs.

## What gets in

- Licence **CC0** only (Meshy shows it on each model; CC0 may be resold without credit). Credits are kept anyway in
  `models/catalog.csv` (author, Meshy link).
- **Textured** (has a colour map), not NSFW.
- **Triangles** (read from Meshy's task data, and checked again in the downloaded file):
  weapons and props 120-10,000; monsters, characters, animals, vehicles up to 20,000 (Roblox's limit for one
  MeshPart).
- Must fall into a theme: Weapons, Monsters, Props, Characters, Animals, Vehicles. Everything else is skipped.

## Where things are (on the owner's computer only; `models/` and `_state/` are git-ignored)

```
models/<Theme>/<Sub>/<Name>_<triangles>t.glb   the model (GLB, textures inside)
models/<Theme>/<Sub>/<Name>_<triangles>t.png   Meshy's preview picture
models/catalog.csv                             one row per model: file, theme, folder, name, triangles,
                                               licence, author, likes, downloads, Meshy link, task id, date
```

Sub-folders: Weapons (Swords, Daggers_Knives, Axes, Hammers_Maces, Spears_Polearms, Bows_Crossbows, Guns,
Explosives, Heavy_Artillery, Staffs_Wands, Shields, Armor_Helmets, Other_Weapons); Monsters (Dragons, Undead, Demons,
Slimes_Blobs, Golems_Elementals, Spiders_Insects, Orcs_Goblins_Trolls, Beasts_Mythic, Aliens_Mutants,
Other_Monsters); Props (Eggs, Containers, Treasure_Loot, Furniture, Lights_Fire, Nature, Buildings_Structures, Decor,
Food, Tools_Items, SciFi_Tech); Characters; Animals; Vehicles; Sets/<Theme> (several items in one file, 20k-80k
triangles, to split before selling). `models/_Review/` holds what must not go into a pack as it is: `IP_Risk` (names
of other people's characters or brands: Pokémon, Minecraft, Marvel...), `Over_20k` (over Roblox's limit for one mesh)
and `Unclassified` (no theme found in the name).

Kept outside the library, never deleted: `_dupes/` (byte-identical copies and reposts), `_zips/` (zips already
unpacked).

## Tidying

- `tools/tidy_downloads.py` places the Meshy files left in Downloads.
- `tools/dedupe_library.py` moves byte-identical copies out of the library.
- `tools/resort.py` re-sorts the whole library from the names with harvest.js's RULES (the last word wins, describing
  words such as stone or gold lose, a folder that still fits the name stays), fills the catalog, and writes its moves
  to `_state/resort_moves.csv`. It can be run again any time; a second run moves nothing.
- `tools/split_sets.py` (inside Blender 5.2: `blender -b --factory-startup -P tools/split_sets.py -- [--apply]`)
  empties `models/Sets/`. Most "sets" were one big model (247 of 278): those are reduced to the library's limit
  (10k triangles for weapons and props, 20k for the rest; the look stays the same). Real sets (several items
  apart from each other) give one file per item, `<Name>_Part<N>`, with a rendered preview. Every result has its
  pivot at its bottom centre. The originals stay in `_originals/sets/`.
- All of them: dry run first, `--apply` to do it, with the sorter stopped. `tools/rules.py` holds the naming and
  theme rules they share.
- Labels repaired 2026-11-18: the old sorter matched files by triangle count alone and gave about 3,500 files
  another model's name, folder, cover and credits (a "dragon" was a mug). Each file's true model was found from
  Edge's download records (same byte size and save time; the link holds the Meshy id) and its row, name, folder
  and cover were fixed; the moves are in `_state/relabel_log.csv`. About 40 split parts and 65 files without a
  record keep their old credits.

## Making a pack for Roblox

`tools/roblox_ready.py` (in Blender: `blender -b --factory-startup -P tools/roblox_ready.py -- <out dir> <glb...>`)
writes copies ready for Roblox: textures cut to 1024 px (Meshy ships 4K, up to 80 MB a file; Roblox's upload limit
is 20 MB), a real size in studs per folder (characters 5.5 tall, swords 4.5 long, trees and nature 6, buildings 30,
...; Meshy makes everything about 2 units and Roblox reads 1 unit as 1 stud), pivot at the bottom centre.

Sellable packs (steps, prices, listing text: `STORE.md`), all in Blender `-b --factory-startup -P <tool> -- ...`
except `pick_pack.py` (plain `python -I`):
- `tools/pack_sheet.py -- <Theme/Sub> <count> [<skip>]`: contact sheet of a folder's best-liked Meshy covers.
- `tools/pick_pack.py <sheet txt> <pack id> <cells>`: writes `packs/<pack id>.txt`; add `<TAB>name` by eye.
- `tools/build_pack.py -- <pack id>`: one GLB of the pack, Roblox-ready, plus its credits list.
- `tools/render_pack.py -- <pack id>`: the 1:1 cover from the real files; it prints which model sits in which cell.
  Look at it: a few files hold another model than their Meshy cover (8 of 340 picked weapons on 2026-11-18).

## Polyfork models (`polyfork/`, git-ignored)

Added 2026-11-25 on the owner's order: every free model of polyfork.dev (3,587 on that day: props, buildings,
vehicles, characters, animals, terrain...), with their motion. Low-poly, flat vertex colours, no textures, real size
in metres (Y up), pivot on the ground.

- **Licence, our rule:** use them in our own games and in client work under the Polyfork licence (commercial use,
  no credit, may modify). **Never sell them or re-upload them as a pack** (Creator Store, Fab, itch...): the
  Polyfork licence forbids it, and repackaging someone's free models is not a product. They are not CC0 like the
  Meshy files above, so they never go into a pack. If a shipped game shows the mesh files under CC BY 4.0
  instead, the credit line is in `catalog.csv` (`credit_cc_by`). The `.mjs` sources are Polyfork licence only.
- **Download:** `python -I tools/polyfork_download.py products/lowpoly-library/polyfork` (public API, no key,
  4 at a time). Run it again to fetch only what failed (`errors.txt`) or what is new.
- **Layout:** `models/<class>/<id>/` holds `<id>.glb`, `<id>.fbx`, `<id>.mjs`, `<id>-params.json`,
  `<id>-colliders.json`, `info.json` (the full record) and `hero.png`. `catalog.csv` has one row per model,
  with its kit, size, rigged parts and clips.
- **Motion:** (1) a model's own clips (a carousel turning, doors, wheels) are inside its GLB and FBX, listed under
  `clips` in `info.json`; its moving parts are named groups with the pivot at the hinge (`rigged_parts`).
  (2) Characters carry Idle, Walk and Run. Every Polyfork humanoid shares one Mixamo-named skeleton, so the
  85-clip humanoid library (CC0, Quaternius; walk, run, sword combos, spells, pistol, zombie, dance, death...) is
  kept once in `animations/`: `clips/*.json` (raw), and `rig/<clip>.glb|.fbx` (the Traveller character carrying
  that one clip; the clip fits every Polyfork character). `animations/modules/` has Polyfork's three.js helpers.
- **Roblox:** sizes are metres; 1 m = 1 / 0.35 stud ≈ 2.86 studs (a 1.75 m person = 5 studs). Scale on import.

## How it runs

1. `tools/harvest.js` runs inside a www.meshy.ai tab in the owner's Edge (signed in as the owner, automatic
   downloads allowed for the site). It walks the public community list by tag and category, keeps the models
   above, then loads each one in a separate download window and clicks its Download button (glb). The window does
   a full page load per model, so memory is freed; the old way (one tab, site router) froze every 15-30 minutes.
   Every 5 clicks the main tab saves a small manifest file.
   Pop-ups are allowed for www.meshy.ai in Edge, so the script opens the download window itself, and replaces it
   after 3 failures in a row. The code is stored in the page's localStorage (`ll_code`); the big lists live in
   the page's IndexedDB. To (re)start, run
   `window.__ll=0; new Function('return '+localStorage.getItem('ll_code'))()` (a newer start makes the older
   loops quit). Stop it with `localStorage.setItem('ll_stop','true')`.
2. `tools/sorter.py` (`python -I tools/sorter.py`, runs forever) watches `~/Downloads`: the pane saves each file as
   `<guid>.tmp`. A named `Meshy_AI_*.glb` is matched by the Meshy id in Edge's download record of that file; a
   `<guid>.tmp` (no record) by triangle count to an entry clicked in the 10 minutes before. Then it is moved and
   renamed into its folder, its preview picture fetched, and a catalog row written.

Notes:
- Meshy allows one signed-in session. Signing in elsewhere signs the pane out; the downloader then waits.
- Names come from the Meshy title or prompt (first words, filler removed); some are Spanish or odd and get fixed
  when a pack is curated.
- Studio test 2026-11-18 (test place only): a GLB uploads as a Model and imports as one textured MeshPart with its
  pivot at the bottom. Raw library files are about 2 studs and too heavy; `roblox_ready.py` fixes both. Uploads work
  through the Studio instance where the owner allowed the folder (Assistant Settings -> MCP Permissions). Such an
  upload is a Package and cannot be sold; a pack for sale goes through Studio's Save to Roblox (`STORE.md`).
