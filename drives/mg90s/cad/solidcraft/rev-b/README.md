# MG90S rev B in SolidCraft

The MG90S drive's mount and control pod, rebuilt natively in SolidCraft from user parameters for rev B. Rev B puts the electronics on the N20's perfboard (see [change request item 6](../../../docs/change-request-rev-b.md#6-perfboard-and-esp32-c6-super-mini)). The mount loses every cut the loose-wired boards needed and gains the N20's perfboard seat. Built with solidcraft-cli 0.54.1 on 2026-12-03.

This is where rev B's mount and pod are edited. The [v52 port](../README.md) beside it stays as the record of Fusion version 52, the last MG90S design in Fusion.

| File | What |
|---|---|
| `MG90S rev B.solidcraft` | The design: `Servo_Mount` and `Control_Pod`, each in its own component, driven by one set of 76 user parameters. It's saved without a body cache, so SolidCraft rebuilds the bodies on opening. |
| `servo_mount.js`, `control_pod.js` | Each part's parameters (with comments) and features |
| `build.js`, `lib.js` | Write `mg90s_rev_b.commands.json`, the command script that builds the design |
| `perfboard.js` | The [perfboard layout](../../../docs/perfboard.md) as data: checks its nets and draws `docs/images/perfboard.svg` |

## Changing it

Open `MG90S rev B.solidcraft` and change a user parameter. Every size and position is an expression of the parameters, and the two parts share the ones they have in common (`half_w`, `end_x0`, `wall_x1`, and the pod screw positions `pod_x0`, `pod_x1`, `pod_z0`, `pod_z1`, `pod_z_top`), so the mount and the pod move together.

To add or remove a feature, or to change a parameter's default, edit the part's `.js` file and rebuild:

```sh
node build.js
solidcraft-cli run mg90s_rev_b.commands.json --save "MG90S rev B.solidcraft"
```

`solidcraft-cli` keeps the body cache when it saves this way. To save without it, as the committed file is, run `file.save` with `cache: false` on the result.

The fillets and chamfers pick their edges by points written as numbers in `servo_mount.js`. In the saved design the picks follow their edges when a parameter changes. A rebuild from the script starts from the defaults, so if you change the default of a parameter that moves one of those edges (`half_w`, `wall_t`, `base_z`, `mount_h`, `flange_l`, the base or wall ends), update its pick points too.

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

## How it was checked

- **Against Fusion version 52** (`inspect.compare`, 0.01 mm, Fusion's STEP in [`../pipeline/v52/fusion_ref`](../pipeline/v52/fusion_ref)):
  - **Mount:** it differs only on the −Y side. That's the perfboard seat, the filled-in pockets and the 1 mm the servo-lead groove gave up, plus the two −X board pilots, which run into the side wall. The servo opening, walls, flange, bore, recess, pod pilots and pod wire route are identical.
  - **Pod:** it differs only where listed above (1.1 mm³ of plug and 1.0 mm³ of sliver, and 9.4 mm³ more notch). That was before the switch and pot holes were dropped; filling them added 141.8 mm³, which is their volume.
- **Against the N20's mount** (Fusion *Cam Rotation N20* version 41): the perfboard rail, supports, gussets and pilots are identical, so the N20's board and cover screws fit. (The N20 keeps the 7 mm groove.)
- **Parameters:** these were changed and set back, each in one run. Every feature rebuilt with no error or warning, and the volumes came back exactly.
  - Mount alone: `mount_h`, `pb_cx`, `pb_gap`, `recess_depth`, `bore_d`.
  - Pod alone: `pod_depth`, `btn12_x` (before the switch and pot holes were dropped).
  - Combined design: `half_w`, `pod_x0`.
- **Interference:** none between the mount and the pod.
- **Volumes:** `Servo_Mount` 47,424.98 mm³ (Fusion version 52: 43,322.54), `Control_Pod` 8,094.51 mm³ (Fusion version 52, with the switch and pot holes: 7,962.16). The committed file was reopened and rebuilt to these numbers with no feature errors.
- **Clearances:** unchanged from Fusion version 52. The side walls are still 14.675 mm from the servo axis inside, and the pod's interior is still 23 × 34 × 22 mm.

## Not done yet

- **The perfboard layout is done** ([perfboard.md](../../../docs/perfboard.md), 2026-12-04), but the wiring page, cut list and schematic still describe the loose-wired drive until rev B is built.
- **An electronics cover.** The layout puts every shared part in the N20's holes, so the N20's cover should fit as it is (its motor-cable notch unused). Placed as on the N20 (its Fusion version 41 STEP), it doesn't touch the rev B mount or pod (`inspect.interference`). Test-fit a real one before making an MG90S cover.
- **Print files.** [`../../stl`](../../stl/README.md) still holds Fusion version 52's parts. Export the two bodies as STL and orient them with [`orient_stl.py`](../../fusion/orient_stl.py) once the cover is settled. Print the mount wall face down, as before: the gussets are there for that orientation.
- **The adapters, bushings, clamps, shims and coupons** are unchanged by rev B. Their v52 port and the Fusion STLs still apply.
