# Fusion to SolidCraft pipeline (N20 drive)

This rebuilds the N20 drive's printed parts natively in SolidCraft from the history of the Fusion design *Cam Rotation N20*. The bought parts come in as STEP. It was first run against Fusion version 22 with SolidCraft 0.26.1, on 2026-10-29. It was rerun on the same data with SolidCraft 0.54.1 on 2026-12-03, with the converter fixes from the [MG90S port](../../../../mg90s/cad/solidcraft/README.md).

## On SolidCraft 0.54.1

Every part builds with every workaround off (`--raw=all`), the mount included. On 0.26.1 the mount had to be Fusion's STEP. `../N20 SolidCraft v22.solidcraft` now holds the native mount.

| Part | Volume, worst feature | Against Fusion's STEP (0.01 mm) |
|---|---|---|
| `Servo_Mount` (41 features) | 0 | identical (largest deviation 0.002 mm) |
| `N20_Cartridge`, `N20_Latch_Key`, `Control_Pod` | 0 | identical |
| `Adapter_Clamp_0625`, `Adapter_Clamp_025` (body and cap) | 0.98 mm³ | identical |
| `Adapter_075`, `_0625`, `_025`, `_075_Sleeved` | 2.1 mm³ | differ only at the grip countersinks (the [repro 06](../repros/README.md) chamfer) |

The clamps' cap volume differs from Fusion's by under 1 mm³ while the shapes agree, so that is a difference in how the two programs measure the cap. With the workarounds on, every part still builds, but the clamps agree with Fusion slightly less well. The workarounds stay in `convert26.js` for older SolidCraft versions.

## Running it

Run the Node scripts from this folder. The Python scripts run inside Fusion, and still write to the temp folder of the session that made them (`OUT`, `BASE` and `D` near the top of each). Point those at this folder's `v22` before running them again. The `path` entries in `v22/*/placements.json` are from that run too; `assemble22.js` and `compare.js` only use their file names.

`v22/purchased/` holds STEP exports of the bought parts as they sit in the Fusion design. Some come from third parties (the XIAO, the N20 motor model, McMaster screws), under their own terms.

| Step | Script | Output |
|---|---|---|
| 1. Feature history of one Fusion component | `xrun.sh <Component>` (runs `extract20.py` in Fusion through `fusion.js`) | `v22/<Component>.json`, and `.smt` files for any solids with no history |
| 2. Solids with no history into extrudable slabs | `slabs.py` (in Fusion) | `v22/slabs.json` |
| 3. STEP exports | `export22.py`, `exportdrv.py` (in Fusion) | `v22/fusion_ref/` (print parts, for comparison), `v22/purchased/` (bought parts) |
| 4. Build and check every part | `./build.sh <scratch folder> [part...]` | For each part: its build, its volume check and its comparison with Fusion's STEP; then `full/native.json`, every part as one script |
| 5. Assembly | `node assemble22.js design.json "../N20 SolidCraft v22.solidcraft" --base=<scratch folder>/full/native.json`, then `solidcraft-cli run design.json` | Native parts, any `--stand-in=` parts as Fusion's STEP, the bought parts, and a hidden Fusion reference with `inspect.compare` colouring. Saved without SolidCraft's body cache (2.3 MB, rebuilt on opening); `--cache` keeps it (about 14 MB). |

`build.sh` runs `convert26.js` (one part: `node convert26.js v22 script.json --only=<Component> --check --raw=all`), then `volcheck.js <folder>`, which lists the features more than 0.5 mm³ away from Fusion's volume, and `compare.js <folder> <Component>`, which writes the STEP comparison.

`--raw=` turns off the named workarounds (`ring`, `csk`, `cap`, `dflat`, `flange`, `pdrelief`, `d1tool`, `socket`, or `all`). `retry.sh` and `cutat.js` retry one failing feature against a saved prefix. `mkrepro.js` writes standalone bug repros; those are in `../repros`.
