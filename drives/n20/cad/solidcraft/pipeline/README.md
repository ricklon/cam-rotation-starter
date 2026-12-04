# Fusion to SolidCraft pipeline (N20 drive)

This rebuilds the N20 drive's printed parts natively in SolidCraft from the history of the Fusion design *Cam Rotation N20*. The bought parts come in as STEP. It was first run against Fusion version 22 with SolidCraft 0.26.1, on 2026-10-29. On 2026-12-03 it was rerun on that data with SolidCraft 0.54.1, using the converter fixes from the [MG90S port](../../../../mg90s/cad/solidcraft/README.md). The same day, the parts were re-extracted from Fusion version 41 (rev C: electronics cover, encoder cartridge, N20 bushings). The version 22 data is in the git history (`git show d9c8e4e:drives/n20/cad/solidcraft/pipeline/v22/...`).

## On SolidCraft 0.54.1

Every workaround is off (`--raw=all`). In `v41` and `../N20 SolidCraft v41.solidcraft`, every printed part is built natively, except `PETG_Fit_Coupon`. Its labels are sketch text, which `extract20.py` can't read, so Fusion's STEP stands in for it. (On 0.26.1 the mount also had to be Fusion's STEP.)

| Part (Fusion version 41) | Volume, worst feature | Against Fusion's STEP (0.01 mm) |
|---|---|---|
| `Servo_Mount` (48 features) | 0 | identical (largest deviation 0.0024 mm) |
| `N20_Cartridge`, `N20_Latch_Key`, `Control_Pod`, `N20_Electronics_Cover` | 0 | identical |
| `Bushing_075`, `_0625`, `_025` | 0 | identical |
| `N20_Socket_Coupon`, `N20_Mount_Fit_Coupon` (three pieces), built with the mount and pod they are cut from | 0 | identical |
| `Adapter_Clamp_0625`, `Adapter_Clamp_025` (body and cap) | 0.98 mm³ | identical |
| `Adapter_075`, `_0625`, `_025`, `_075_Sleeved` | 2.1 mm³ | differ only at the grip countersinks (the [repro 06](../repros/README.md) chamfer) |

The clamps' cap volume differs from Fusion's by under 1 mm³ while the shapes agree, so the difference is in how the two programs measure the cap. With the workarounds on, every part still builds, but the clamps agree with Fusion slightly less well. The workarounds stay in `convert26.js` for older SolidCraft versions.

The electronics cover is drawn, mirrored to match the board as built, and the unmirrored original is removed. The fit coupon's pieces are free-moved to the bed plane. `extract20.py` and `convert26.js` handle body mirrors, Remove features and free moves for this (since 2026-12-03, in the MG90S copies too).

## Running it

Run the Node scripts from this folder. The Python scripts run inside Fusion and write to this checkout's `v41` (`OUT`, `BASE` and `D` near the top of each). Change those, and `v41` in `xrun.sh`, `build.sh`, `compare.js` and `assemble22.js`, if your checkout is elsewhere or you extract a later version. The `path` entries in `v41/*/placements.json` are absolute; `assemble22.js` and `compare.js` only use their file names.

Extracting rolls the timeline back and forth, which leaves the Fusion document marked modified. Close it without saving.

`v41/purchased/` holds STEP exports of the visible bought parts as they sit in the Fusion design: the perfboard (with the PD board, the Super Mini, the DRV8833, D1, RV1 and C3), C1, the N20 motor and encoder, the button, the wiring, screws and zip ties. Some come from third parties (the N20 motor model, McMaster screws), under their own terms.

| Step | Script | Output |
|---|---|---|
| 1. Feature history of one Fusion component | `xrun.sh <Component>` (runs `extract20.py` in Fusion through `fusion.js`) | `v41/<Component>.json`, and `.smt` files for any solids with no history |
| 2. Solids with no history into extrudable slabs | `node fusion.js slabs.py` | `v41/slabs.json` |
| 3. STEP exports | `node fusion.js export22.py` | `v41/fusion_ref/` (print parts, for comparison), `v41/purchased/` (visible bought parts) |
| 4. Build and check every part | `./build.sh <scratch folder> [part...]` | For each part: its build, its volume check and its comparison with Fusion's STEP; then `full/native.json`, every part as one script |
| 5. Assembly | `node assemble22.js design.json "../N20 SolidCraft v41.solidcraft" --base=<scratch folder>/full/native.json --stand-in=PETG_Fit_Coupon`, then `solidcraft-cli run design.json` | Native parts, the `--stand-in=` parts as Fusion's STEP, the bought parts, and a hidden Fusion reference with `inspect.compare` colouring. Saved without SolidCraft's body cache (2.1 MB, rebuilt on opening); `--cache` keeps it. |

`build.sh` runs `convert26.js` (one part: `node convert26.js v41 script.json --only=<Component> --check --raw=all`; the coupons also take the mount and pod), then `volcheck.js <folder>`, which lists the features more than 0.5 mm³ away from Fusion's volume, and `compare.js <folder> <Component>`, which writes the STEP comparison. Steps 1–5 take about 15 minutes in all.

`--raw=` turns off the named workarounds (`ring`, `csk`, `cap`, `dflat`, `flange`, `pdrelief`, `d1tool`, `socket`, or `all`). `retry.sh` and `cutat.js` retry one failing feature against a saved prefix. `mkrepro.js` writes standalone bug repros; those are in `../repros`. These three were written for the version 22 data.
