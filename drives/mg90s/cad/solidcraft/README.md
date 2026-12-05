# SolidCraft port

The MG90S drive's printed parts, rebuilt natively in SolidCraft from the history of the Fusion design *Cam Rotation Starter*, version 52. Built with solidcraft-cli 0.54.1 on 2026-12-03.

[`pipeline/v52/MG90S SolidCraft v52.solidcraft`](pipeline/v52), archived there on 2026-12-04, holds the 13 parts SolidCraft builds, in Fusion's positions, plus Fusion's STEP of the two it can't build yet. The bought parts (servo, XIAO, PD board, screws) are not in it.

**This is the record of Fusion version 52, not the design.** Every printed part is now built from user parameters in [`rev-b/`](rev-b/README.md), and that's where they are changed: rev B's mount, pod and cover, and the parts rev A and rev B share. This port still has rev A's mount and pod, with the loose-wired electronics' pockets and seats. It was a trial, as the [N20 drive's](../../../n20/cad/solidcraft/pipeline/README.md) was. Of the [STLs](../stl/README.md), only rev A's mount, pod and panel coupon still come from Fusion.

## How close it is

Each part was checked two ways: its volume after every Fusion feature, and the finished body against Fusion's STEP export of it (`inspect.compare`, 0.01 mm tolerance).

| Part | Features | Volume, worst feature | Against Fusion's STEP |
|---|---|---|---|
| `Servo_Mount` | 27 | 0.016 mm³ | identical (largest deviation 0.003 mm) |
| `Control_Pod` | 7 | 0 | identical |
| `Bushing_075`, `_0625`, `_025` | 5 each | 0 | identical |
| `Fit_Test_Coupon` | 6 | 0 | identical |
| `Shim_075` | 4 | 0.09 mm³ | identical |
| `Adapter_Clamp_0625`, `_025` (body and cap) | 14 each | 0.56 mm³ | identical |
| `Adapter_075`, `_0625`, `_075_Sleeved` | 10 each | 0.81 mm³ | the grip countersinks differ, by up to 0.13 mm |
| `Adapter_025` | 9 | 1.37 mm³ | the grip countersinks differ, by up to 0.27 mm |
| `Panel_Fit_Coupon` | — | — | not built: Fusion holds it with no history, and its faces don't all run along one axis, so it can't be cut into slabs. Fusion's STEP stands in. |
| `Dowel_Fit_Gauge` | — | — | not built: its size labels are sketch text, which the extractor can't read. Fusion's STEP stands in. |

The 0.5 mm³ on the 1/4 clamp's cap is a measuring difference: SolidCraft measures Fusion's own STEP of the cap at the same volume as its native cap.

The countersinks are the difference the N20 found (its [repro 06](../../../n20/cad/solidcraft/repros/README.md)): a chamfer where a cross hole meets the adapter's outer cylinder. It's smaller on 0.54.1 than on 0.26.1, and well under a printer's resolution.

None of the N20's workarounds were needed. On 0.54.1 that drive's repros all build; all but the countersink (06, now 2.1 mm³ off) give Fusion's volumes.

## What it isn't yet

- **Not parametric.** The pipeline copies Fusion's features as numbers in world space, not as expressions. `spline_dia`, `fit_clear`, `hole_clear` and the other [user parameters](../README.md#opening-the-parametric-model) don't drive these parts. To change one, change it in Fusion and run the pipeline again.
- **No bought parts.** `export22.py` can export them from Fusion, but several are third-party models (the XIAO, the MG90S, McMaster screws), under their own terms, so they are not in the repository.
- **One shim.** Fusion holds one 3/4" shim, at the default `shim_dowel` of 18.5 mm; the other three shim STLs are that part at other values.

## Running it again

The scripts are in [`pipeline/`](pipeline). The Python scripts run inside Fusion, through Fusion's MCP server (`fusion.js` sends them). The Node scripts and `build.sh` run anywhere with Node and `solidcraft-cli`.

| Step | Run | Output |
|---|---|---|
| 1. Feature history of one part | `./xrun.sh <Component>` with *Cam Rotation Starter* open in Fusion | `v52/<Component>.json`, and `.smt` files for bodies with no history |
| 2. Bodies with no history into slabs | `node fusion.js slabs.py` | `v52/slabs.json` |
| 3. Fusion's STEP of each print part | `node fusion.js export22.py` | `v52/fusion_ref/` (it also writes the bought parts to `v52/purchased/`) |
| 4. Build, check and assemble | `./build.sh <scratch folder>` | Each part built alone with its volume check and STEP comparison, then `MG90S SolidCraft v52.solidcraft` |

`build.sh` passes `--raw=` with every workaround's name, so `convert26.js` builds the features as Fusion has them. For a newer Fusion version, extract into a new folder, change `v52` in the scripts, and keep the old one for comparison.
