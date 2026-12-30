# Joukowsky Dynamics: subprojects

This repo holds three concepts that share one CAD library. Match the request to one row, then open only that row's files. `README.md` has a section on each: search it.

| Subproject | Covers | Page code | CAD source (`cad/source/`) | Generated output |
|---|---|---|---|---|
| Fan-wheel vehicle | Full-size flying car, tabs 01–07 | `index.html`, `app.js` (tabs 01–04), `advanced/` (tabs 05–08) | `build_rev08.py`, `proprotor.py`, `body_sections.json` | `advanced/data/*.*`, `cad/rev08/` |
| Miniature prototype | 1:11.5 flying model and its fan motor, tab 08 | `advanced/advanced.js` (search "mini") | `build_mini.py`, `motor_design.py` | `advanced/data/mini/`, `cad/mini/` |
| Tideline satellite | SAR satellite and the tabletop rail SAR | `satellite/` | `build_sat.py`, `build_railsar.py` | `satellite/data/`, `cad/sat/`, `cad/sat-proto/` |

Shared by all: `cad/source/jdcad.py`, and at the root `base.css` (colours and controls) and `style.css` (the workbench layout); `advanced/advanced.css` styles the blueprint, physics and prototype tabs of both pages. `cad/a1-baseline/` and the A1-road files in `cad/` are the unchanged Rev 07 package.

## Keeping reads small

- `app.js` (about 670 KB, bundled) and `advanced/advanced.js` (about 175 KB): search them, don't read them whole.
- Never read STEP, STL, ZIP or `meshes.bin` files. Query `parts.json` and BOM CSVs with a script.

## Before moving or editing files

- Don't move or rename folders: this is a live GitHub Pages site, and the pages and CAD scripts use these paths.
- Generated output comes from the CAD scripts. Change the script and rebuild, not the output.
- When a subproject is added or its files move, update its row here.
