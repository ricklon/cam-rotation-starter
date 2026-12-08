# MG90S rev B in SolidCraft

Every printed part of the MG90S drive, built natively in SolidCraft from user parameters: rev B's mount, control pod, electronics cover and panel fit coupon, and the parts rev A and rev B share (the adapters, clamps, sleeved adapter and shim, bushings, fit-test coupon and dowel gauges). Rev B puts the electronics on the N20's perfboard (see [change request item 6](../../../docs/change-request-rev-b.md#6-perfboard-and-esp32-c6-super-mini)). The mount loses every cut the loose-wired boards needed and gains the N20's perfboard seat. Built with solidcraft-cli 0.54.1 on 2026-12-03.

This is the MG90S's design, where its printed parts are edited (since 2026-12-07). Fusion's *Cam Rotation Starter* is frozen at version 53 as the record of rev A, whose mount, pod and panel coupon exist only there. The [v52 port](../README.md) is kept as the record of Fusion version 52 in SolidCraft (version 53 has the same geometry): it still has rev A's mount and pod, with all their history.

| File | What |
|---|---|
| `MG90S rev B.solidcraft` | The design: `Servo_Mount`, `Control_Pod`, `Panel_Fit_Coupon`, `Electronics_Cover` and the [shared parts](#the-shared-parts), each in its own component, driven by one set of 164 user parameters. It's saved without a body cache, so SolidCraft rebuilds the bodies on opening. |
| `servo_mount.js`, `control_pod.js`, `panel_fit_coupon.js`, `electronics_cover.js`, `shared_parts.js` | Each part's parameters (with comments) and features |
| `build.js`, `lib.js` | Write `mg90s_rev_b.commands.json`, the command script that builds the design |
| `export_stl.json` | Exports every part's print file to [`../../stl/raw`](../../stl/README.md#rev-b) (see [Print files](#print-files)) |
| `perfboard.js` | The [perfboard layout](../../../docs/perfboard.md) as data: checks its nets and draws `docs/images/perfboard.svg` |

## Changing it

Open `MG90S rev B.solidcraft` and change a user parameter. Every size and position is an expression of the parameters, and the mount and pod share the ones they have in common (`half_w`, `end_x0`, `wall_x1`, and the pod screw positions `pod_x0`, `pod_x1`, `pod_z0`, `pod_z1`, `pod_z_top`), so the mount and the pod move together. The cover shares the board seat's (`pb_cx`, `pb_cz`, `pb_gap`, the corner holes) and follows it. The mount's bore and flange recess follow the bushings' `bush_od`, `bush_flange_dia` and `bush_flats`.

To add or remove a feature, or to change a parameter's default, edit the part's `.js` file and rebuild:

```sh
node build.js
solidcraft-cli run mg90s_rev_b.commands.json --save "MG90S rev B.solidcraft"
```

`solidcraft-cli` keeps the body cache when it saves this way. To save without it, as the committed file is, run `file.save` with `cache: false` on the result.

The fillets and chamfers pick their edges by points written as numbers in `servo_mount.js` and `shared_parts.js`. In the saved design the picks follow their edges when a parameter changes. A rebuild from the script starts from the defaults, so if you change the default of a parameter that moves one of those edges (`half_w`, `wall_t`, `base_z`, `mount_h`, `flange_l`, the base or wall ends), update its pick points too. In `shared_parts.js` the same goes for the adapters' and bushings' sizes and `adapter_z`, and for the coupon's corners.

## What changed from Fusion version 52

**`Servo_Mount`**, 35 features (Fusion's history had 30 operations, several of them patching earlier ones):

- **Removed:** the XIAO pocket, the PD board pocket, their zip-tie entries and tunnels, the C1 seat and lead relief, and the D1 seat, lead channel and lead holes. The capacitor and diode go on the perfboard.
- **Simplified:**
  - The bushing seat is one Ø29.2 mm bore and one double-D recess in the wall face. Fusion's history cut a recess under the plate, filled it, added flats and cut the new recess.
  - The two servo-lead grooves are one, 6 mm wide rather than 7 (x −15.5 to −9.5). The N20's lower −X board screw (M2 × 20, about 7 mm into its pilot) would otherwise break into the groove where the servo lead lies; the pilot now stays in solid wall.
- **Kept:**
  - Servo opening and tab holes, side walls, wall-to-base fillets and the edge chamfers.
  - Wall-mount flange and its screw holes.
  - Pod pilots and the pod's wire route (down the +Y face and across the base).
- **Added:** the N20 rev C perfboard seat on the −Y face:
  - The board's back is 5.825 mm off the side wall, centred at x 5.3, z 15.
  - Four 5 mm supports, one under each M2 corner hole (44.5 × 31.8 mm apart), with gussets under the two lower ones.
  - A rail at the +X end, where the side wall stops.
  - Four M2 pilots, 9 mm deep.

**`Control_Pod`**, 9 features:

- **Removed:**
  - The plugged old front-panel button hole. The plug stood 0.025 mm proud of the panel, and a 0.025 mm sliver of the hole was left behind it.
  - One of the two overlapping wire notches. The remaining notch is one rectangle covering both.
  - The direction switch and speed pot holes in the front panel (2026-12-04): the switch is dropped and the knob moves onto the perfboard ([change request items 7 and 8](../../../docs/change-request-rev-b.md#7-the-direction-switch)).
- **Kept:** the 12 mm button in the bottom wall.

**`Panel_Fit_Coupon`**, 3 features (new, 2026-12-04): the bottom 10 mm of the pod (`coupon_h`), with the button hole in its bottom wall and the side walls and front panel round it, built from the pod's own parameters, so it follows them. It stands `coupon_dx` (45 mm) along X from the pod. It leaves out the pod's back frame and wire notch, which the button doesn't touch. The button's centre is 7 mm from the inside of the +X wall, so its 13.8 mm nut has about 0.1 mm to spare there; the front panel and the open back are 10 and 12 mm away. Volume 2,198.20 mm³, as worked out from its sizes; it doesn't interfere with any other part.

## The electronics cover

The cover over the perfboard, 16 features. It becomes the mount's outer −Y wall. It's the N20 rev C cover (`N20_Electronics_Cover`, Fusion *Cam Rotation N20* version 41) without the 7 mm notch for the N20's motor cable: the servo's wires come up behind the board instead.

- **Top:** 2 mm thick, 9 mm above the board's component side (`cov_h`), with 9 mm holes for C1 and C3 and a notch for RV1's body.
- **Walls:** the +X and −X end walls and the J-edge wall reach 1.5 mm past the board's top. The side toward the box wall is open, and so is the −X end over both USB-C ports.
- **Posts:** three 5 mm posts, with M2 clearance holes, over the mount's +X lower, +X upper and −X lower pilots. The −X upper corner (A17) is under U1 and has no post or screw.
- **Knob wall:** the J-edge wall stands 0.3 mm past the board edge and is 2 mm thick. It has RV1's Ø7.2 mm hole at the shaft height (5 mm), with an Ø11.5 × 0.8 mm recess outside for the nut.

Fusion's history built the cover the wrong way round, mirrored it, trimmed it and added the knob wall back. Here it's 4 boxes, 3 posts and the cuts, each sized from the board seat and the parts' parameters (`c1_*`, `c3_*`, `rv1_*`, `cov_*`). RV1's body size and C3's position are still assumed, as on the N20.

## How it was checked

- **Against Fusion version 52** (`inspect.compare`, 0.01 mm, Fusion's STEP in [`../pipeline/v52/fusion_ref`](../pipeline/v52/fusion_ref)):
  - **Mount:** it differs only on the −Y side. That's the perfboard seat, the filled-in pockets and the 1 mm the servo-lead groove gave up, plus the two −X board pilots, which run into the side wall. The servo opening, walls, flange, bore, recess, pod pilots and pod wire route are identical.
  - **Pod:** it differs only where listed above (1.1 mm³ of plug and 1.0 mm³ of sliver, and 9.4 mm³ more notch). That was before the switch and pot holes were dropped; filling them added 141.8 mm³, which is their volume.
- **Against the N20's mount** (Fusion *Cam Rotation N20* version 41): the perfboard rail, supports, gussets and pilots are identical, so the N20's board and cover screws fit. (The N20 keeps the 7 mm groove.)
- **Parameters:** these were changed and set back, each in one run. Every feature rebuilt with no error or warning, and the volumes came back exactly.
  - Mount alone: `mount_h`, `pb_cx`, `pb_gap`, `recess_depth`, `bore_d`.
  - Pod alone: `pod_depth`, `btn12_x` (before the switch and pot holes were dropped).
  - Combined design: `half_w`, `pod_x0`.
- **The cover against the N20's:** built with the N20's motor notch (an option in `electronics_cover.js`, not in the design), it matches Fusion's `N20_Electronics_Cover` STEP (version 41, placed as on the N20) exactly: 6,208.90 mm³ each, with a largest deviation of 0.002 mm. Without the notch it's 6,397.90 mm³. The notch also cut 1 mm into the top, so the difference is 189 mm³.
  - **Posts and holes:** the posts are on the mount's pilots by construction (`pb_xl`, `pb_xr`, `pb_zl`, `pb_zu`).
  - **C1 and C3 holes:** these sit where the N20's do, and C1, C3 and RV1 are in the N20's holes on the [board](../../../docs/perfboard.md).
- **Interference:** none between any two of the mount, the pod and the cover. The cover's walls stop 0.1 mm short of the board's back, as on the N20.
- **The knob and the plugs:** rough envelopes don't touch the mount, the pod or the cover. They were RV1's nut and knob cap (Ø15.6 × 17 mm) and the two USB-C plugs (12.5 × 6.5 mm, 40 mm long). Each plug starts at its port's mouth: U1's 1.4 mm outside the board's −X edge, the Super Mini's 3 mm inside it. Over the ports the cover's top stops 0.4 mm past the board edge, 1 mm short of U1's port.
- **The cover's parameters:** `pb_cx`, `pb_gap`, `half_w` and `cov_h` were changed and set back in one run. The cover followed the board seat, still 0.1 mm off it, and nothing interfered. The volumes came back exactly.
- **Volumes:** `Servo_Mount` 47,424.98 mm³ (Fusion version 52: 43,322.54), `Control_Pod` 8,094.51 mm³ (Fusion version 52, with the switch and pot holes: 7,962.16), `Electronics_Cover` 6,397.90 mm³. The committed file was reopened and rebuilt to these numbers with no feature errors.
- **Clearances:** unchanged from Fusion version 52. The side walls are still 14.675 mm from the servo axis inside, and the pod's interior is still 23 × 34 × 22 mm.

## The shared parts

The parts rev A and rev B both use, rebuilt from Fusion's user parameters and expressions, with Fusion's names. The expressions were read from *Cam Rotation Starter* version 53, and the parts checked against version 52's STEP. So `fit_clear`, `hole_clear`, `spline_dia`, `shim_dowel` and the rest are changed here as the [print notes](../../stl/README.md) describe for Fusion. Each sits where it does in Fusion: the adapters and clamps on the servo axis, the bushings in the mount's bore, and the coupon and gauges off to one side.

| Part | Features | Against Fusion's STEP (0.01 mm) |
|---|---|---|
| `Bushing_075`, `_0625`, `_025` | 7 each | identical |
| `Adapter_Clamp_0625`, `_025`, with `Clamp_0625 cap`, `Clamp_025 cap` | 17 each | identical |
| `Shim_075` | 5 | identical |
| `Fit_Test_Coupon` | 13 | identical |
| `Adapter_075`, `_0625`, `_025`, `_075_Sleeved` | 10 each | the grip countersinks differ, by up to 0.27 mm (0.7–0.9 mm³), as in the v52 port |
| `Dowel_Gauge_075`, `_0625`, `_025` | 8 each | the strips and holes match; the engraved labels are SolidCraft's Arial, not Fusion's, so their outlines differ by up to 0.22 mm (0.03 mm³) |

- **Simpler than Fusion's history.** In Fusion each clamp's ring refills the socket's lead-in chamfer, so the clamps have none, and here the ring goes on before the socket is cut. The cut that separates the cap starts inside the gap, not on its face. The countersinks under the clamp screw heads are cones, run 0.1 mm into the clearance hole.
- **Gauges.** In Fusion the gauges are fixed numbers, not parameters: holes at +0.1, +0.2, +0.3 (A), +0.4, +0.5 (B) and +0.7 mm over each dowel. Here they follow `dowel_large`, `dowel_mid` and `dowel_small`, but not `fit_clear` or `hole_clear`: A and B mark those parameters' defaults.
- **Checked:**
  - Against the rev B mount, pod and cover, none of these parts interferes (`inspect.interference`), at the defaults or with the parameters changed. The adapters and clamps sit on the same axis, one inside another, so they're checked against the mount, not each other.
  - `fit_clear`, `hole_clear`, `spline_dia`, `shim_dowel` and `bush_od` were changed and set back in one run, then `dowel_large`, `socket_depth`, `wall`, `clamp_gap` and `grip_z1` in another. Every part rebuilt without an error and followed (the mount's bore with the bushings, the 3/4 gauge's holes and labels with the dowel), and every volume came back exactly.
- **Not ported:** rev A's `Panel_Fit_Coupon`, which tests the pod's button, switch and pot holes. Its print file is still Fusion's. Rev B's pod has only the button, and has [its own coupon](#what-changed-from-fusion-version-52).

## Print files

Every print file in [`../../stl`](../../stl/README.md) comes from this design except rev A's `Servo_Mount`, `Control_Pod` and `Panel_Fit_Coupon`. Rev B's mount, pod, cover and panel fit coupon are `Servo_Mount_RevB`, `Control_Pod_RevB`, `Electronics_Cover_RevB` and `Panel_Fit_Coupon_RevB`, beside the rev A parts, whose files keep their names until the wiring and assembly pages switch over. `export_stl.json` writes the four shims by setting `shim_dowel` to 19.0, 18.5, 18.0 and 17.5 mm in turn, then back to 18.5. To make them all again after a change, from this folder:

```sh
solidcraft-cli run export_stl.json --in "MG90S rev B.solidcraft" --script-relative
python3 ../../fusion/orient_stl.py
```

The STL chord tolerance is 0.02 mm, so a printed bore comes out at most 0.04 mm tight from the facets, well inside a printer's tolerance. At 0.05 mm it would have been 0.1 mm, a third of `fit_clear`. SolidCraft adds triangles on flat faces that Fusion leaves bare, so its files are about three times the size of Fusion's for the same accuracy (the shared parts: 8.5 MB against 2.8 MB). The meshes are closed, with every edge shared by exactly two triangles. [`orient_stl.py`](../../fusion/orient_stl.py) lays the mount wall face down, as before (the perfboard gussets are there for that), the pod front panel down and the cover top down.

## Not done yet

- **The perfboard layout is done** ([perfboard.md](../../../docs/perfboard.md), 2026-12-04), but the wiring page, cut list and schematic still describe the loose-wired drive until rev B is built.
- **A test fit.** The cover clears the mount and the pod in CAD, but nothing has been built on a real rev B mount and board.
