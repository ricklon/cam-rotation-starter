# CAD

**The MG90S's design is in SolidCraft:** [`solidcraft/rev-b/MG90S rev B.solidcraft`](solidcraft/rev-b/README.md), built from user parameters. Every change to the drive's printed parts is made there (since 2026-12-07). It holds rev B's mount, pod, electronics cover and panel fit coupon, and every part rev A and rev B share.

**Rev A is frozen in Fusion.** Rev A's mount, pod and panel fit coupon exist only in Autodesk Fusion, as the document *Cam Rotation Starter* in MovementStudy › Cam Rotation Tool. That document stays at version 53 as rev A's record: it isn't edited any more. Its exports here stay as they are: `step/`, rev A's three STLs, and the images in [`../docs/images`](../docs/images) that the wiring and assembly guides use. Tag `v1.0-mg90s` matches Fusion version 48 of that document; version 49 sinks the 5/8 clamp's screw heads 1 mm deeper; version 50 enlarges the mount's bushing bore to Ø29.2 mm with the N20 drive's double-D bushings, so the assembled 5/8 clamp drops through from above; version 51 moves the bushing's flange recess to the mount's wall face, so the bushing goes in from the wall side and the box wall retains it (`bush_recess_depth`, 1.6 mm); version 52 adds no features after that change (its timeline ends with a position snapshot). Version 53 (saved 2026-12-04) is the latest and changes no geometry: its timeline is the same 493 items, still ending with that snapshot, and every printed body's volume matches version 52's STEP within 0.002%. The shared parts' expressions in [`solidcraft/rev-b`](solidcraft/rev-b/README.md#the-shared-parts) were read from version 53.

This folder holds the SolidCraft design, rev A's Fusion exports, the print files, and the scripts used to build and document the model.

| Folder | What's in it |
|---|---|
| [`solidcraft/rev-b/`](solidcraft/rev-b/README.md) | **The design.** Every printed part, built from user parameters in SolidCraft: rev B's mount, pod, electronics cover and panel fit coupon for the perfboard, and the adapters, clamps, bushings, shims, fit-test coupon and gauges both revisions use |
| [`stl/`](stl/README.md) | Print-ready parts, already oriented, with print settings |
| [`solidcraft/`](solidcraft/README.md) | The record of Fusion version 52 in SolidCraft, rev A's mount and pod included; superseded by `rev-b/` |
| [`step/`](step) | Rev A's frozen Fusion design: `cam-rotation-starter.step`, the full assembly (opens in FreeCAD, Onshape, SolidWorks and most CAD tools), and `cam-rotation-starter.f3d`, a Fusion archive with the full parametric history |
| [`fusion/`](fusion) | Python scripts: run inside Fusion on rev A's frozen design (wiring, renders), and on the command line (STL orientation and the print preview) |

## Changing the design

Open `solidcraft/rev-b/MG90S rev B.solidcraft` in SolidCraft and change a user parameter; the parts rebuild. To add a feature or change a default, edit the part's `.js` file and rebuild. Then export and orient the print files. Its [README](solidcraft/rev-b/README.md#changing-it) has the commands. The parameters you're most likely to change:

| Parameter | Default | What it controls |
|---|---|---|
| `dowel_large`, `dowel_mid`, `dowel_small` | 3/4, 5/8, 1/4 in | Shaft sizes; adapters, clamps, bushings, shims and gauges follow |
| `fit_clear` | 0.3 mm | Clearance between dowel and adapter socket |
| `hole_clear` | 0.5 mm | Clearance between dowel and bushing bore |
| `spline_dia` | 5.0 mm | Servo spline pocket; set it from the fit-test coupon |
| `socket_depth` | 18 mm | How far the dowel goes into the adapter |
| `grip_screw_dia`, `grip_z1`, `grip_z2` | 3.1, 11, 19 mm | The adapters' #4 wood-screw holes |
| `pod_pilot_depth` | 5.6 mm | M3 pilot holes for the pod screws |
| `clamp_gap` | 1.5 mm | Split-clamp take-up for sanded dowels |
| `clamp_head_y_mid`, `clamp_pilot_depth` | 2.8, 7.5 mm | 5/8 clamp screw-head depth (keeps the heads clear of the side walls) and the clamp pilot depth |
| `shim_dowel` | 18.5 mm | Measured diameter a 3/4" shim is made for |
| `btn12_hole`, `btn12_x` | 12.2, 7 mm | Rev B pod: the button hole, and its X position (7 mm in from the inside of the +X wall); set them from `Panel_Fit_Coupon_RevB` |

## Rev A's Fusion model

Import `step/cam-rotation-starter.f3d` into Fusion (File → Open → Open from my computer). All dimensions are driven by **user parameters** (Modify → Change Parameters). It's kept for reference: rev A's print files come from it, but it isn't changed any more. The shared parts' parameters above have the same names there. These are rev A's alone:

| Parameter | Default | What it controls |
|---|---|---|
| `box_wall_thk` | 0.5 in | Thickness of the modelled box wall the unit mounts on |
| `hs_len` | 3.8 mm | Servo horn screw length under the head (measured), for the modelled screw; the adapters' hole for it follows `horn_screw_dia` and `horn_head_*` |
| `c1_seat_dia`, `c1_seat_depth` | 8.0, 4.9 mm | Capacitor press-fit seat in the electronics-side wall |
| `d1_seat_dia`, `d1_lead_slot`, `d1_lead_hole` | 2.9, 1.1, 1.0 mm | Diode channel on the inside of that wall, and the holes its leads go out through |

The XIAO in the model is the S3 Sense, used as a stand-in; it has the same footprint as the ESP32-C6.

## Scripts

**`fusion/orient_stl.py`** turns exported STLs into print-ready files. The SolidCraft design's [`export_stl.json`](solidcraft/rev-b/README.md#print-files) writes them into `stl/raw/` (model coordinates); then:

```sh
python3 cad/fusion/orient_stl.py
```

For each part it tries the sensible orientations, keeps the one with the most flat contact on the bed (which also needs the least support), drops it to z = 0, centres it, and updates the parts table in `stl/README.md`.

**`fusion/preview_stl.py`** then draws `stl/print_orientation_preview.png`: every print file on its bed, labelled from that parts table (`uv run --no-project --with pyvista --with matplotlib --with pillow python cad/fusion/preview_stl.py`).

These run in Fusion, on rev A's frozen design. They're kept so rev A's images can be remade; rev B doesn't have its own renders yet:

- **`fusion/wires.py`** rebuilds every wire in the model's `Wiring` component from a list of waypoints, with colours and sizes from the [wire list](../docs/wiring.md). Run it in Fusion's script runner, or through the Fusion MCP server with `exec(open('cad/fusion/wires.py').read())`.
- **`fusion/photo.py`** and **`fusion/steps.py`** render the documentation images into `docs/images`. Set the `CAM_REPO` environment variable, or edit `REPO`, to point at your checkout.
