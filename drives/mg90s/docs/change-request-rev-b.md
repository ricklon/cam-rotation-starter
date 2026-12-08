# Change request: MG90S rev B

**Status: proposed (2026-12-03). Item 6 decided 2026-12-03: yes, the perfboard. Items 7 and 8 decided 2026-12-04: no switch, and the knob on the board; the layout is in [perfboard.md](perfboard.md). The mount and pod for it are in SolidCraft, not Fusion: see [`cad/solidcraft/rev-b`](../cad/solidcraft/rev-b/README.md). Nothing here is in the Fusion document.** Tag `v1.0-mg90s` (Fusion *Cam Rotation Starter* version 48, now version 51) is unchanged.

The N20 drive has been through two change requests and a rev C since the MG90S was tagged. Some of what it learned applies to the MG90S as is; some is a choice to make. This note lists both, so the MG90S can be updated deliberately rather than drifting apart from the N20. Per `AGENTS.md`, each change goes into the MG90S's own Fusion document; nothing is shared by editing the N20's.

Findings from the MG90S's own first build, still in progress, belong here too. Add them under [Build findings](#build-findings) as they come in; they may confirm, reorder or replace the items below.

## Part 1: fixes to carry over

Small changes to the mount and its print files. Each can be checked with a coupon before a full mount is printed. Suggested as one change to the design.

| # | Change | Why (from the N20) | What to do on the MG90S |
|---|---|---|---|
| 1 | Solder relief under the XIAO's pin rows | The first printed N20 mount (2026-10-24) showed that wires soldered through a board's pin rows leave ends and solder underneath, so the board doesn't sit flat. The N20 added a 2.5 mm relief under both rows (`solder_relief_d`); the board rests on the strip between them. | The MG90S's XIAO pocket is the same pocket and has no relief. Add `solder_relief_d` under both pin rows. Check that the wall behind still has material for the zip-tie slots. |
| 2 | Room under the PD board | The PD board has parts all over its underside. The N20 moved it 3.5 mm out onto a pad with a 1 mm ledge round its edge (`pd_relief_d`). | Check a real PD board against the MG90S pocket. If it doesn't sit flat, add a relief or a pad. A pad widens the mount on that side; the wires to the PD terminal (W1, W2, L1–L3, W4) get longer to match. |
| 3 | Diode out of the wall | In the N20's 2026-10-26 change request the diode came out of the wall: soldering wires onto leads poking through 1 mm holes was awkward, and the joints were hard to reach. The N20 put it in a channel under the base, where its own leads make both joints and an iron can reach them. | Move D1 to where its leads can reach the PD + terminal and the XIAO's 5V pad directly, so L3 and W3 go away. Keep it out of the adapter's swept radius (13.5 mm) and clear of the servo. |
| 4 | Strain relief for the servo leads | The N20's motor solder joints were stressed in transit, which led to the wire clamp and a plug-in motor in rev C. | The servo's plug is cut off and its bare leads go into the PD board's screw terminal with nothing holding the cable. Add a zip-tie anchor on the cable's path in the groove (like the N20's A1 and A2), or keep the servo's 3-pin plug and give it a header, so the servo unplugs. |
| 5 | Mount fit coupon | The N20 prints a mount fit coupon (pieces of the real mount and pod) to check the capacitor, diode, board, zip-tie and connector fits before the long mount print. | Make `Mount_Fit_Coupon` from the MG90S mount: the XIAO and PD pockets with their reliefs, the C1 seat, the D1 position and a zip-tie slot. Add it to the [print order](../cad/stl/README.md#print-order-for-a-fit-test) before `Servo_Mount`. |

After part 1: re-run `wires.py` for any moved wire and update [`cut-list.csv`](cut-list.csv), the [wire list](wiring.md) and the [schematic](images/schematic.svg) (bump its REV), re-export the STLs through `orient_stl.py`, and re-render the affected images.

## Part 2: decisions to make

Each of these changes how the drive is built, not just how it fits. Decide them before starting the CAD work, because 6 changes where most of part 1 lands.

### 6. Perfboard and ESP32-C6 Super Mini

**Decided 2026-12-03: yes.** The mount for it is built: the N20's perfboard seat on the −Y face, and none of the XIAO, PD, C1 or D1 cuts ([`cad/solidcraft/rev-b`](../cad/solidcraft/rev-b/README.md)). Items 1–3 are moot. The board layout is in [perfboard.md](perfboard.md): every part the N20 also has sits in the N20's holes, so its electronics cover is the N20's without the motor-cable notch, rebuilt in SolidCraft (not yet test-fitted).

The N20's rev C put the PD board, the Super Mini, the diode, the capacitors and the knob on a 1/4-size ElectroCookie perfboard, under a printed cover that forms the mount's outer wall. Links on the board's underside replace most of the loose wires.

- **For:** the MG90S's circuit is simpler than the N20's (three servo wires, no driver), so the board would have room to spare. Most of the hand-routed harness goes away, and with it the 6-colour 30 AWG cut list. The firmware already builds for the Super Mini (`sdkconfig.supermini`). Both drives would share an electronics layout and build guide.
- **Against:** the largest change. It makes parts 1–3 moot for the electronics side (the pockets, the C1 seat and the D1 channel would go), and it needs a new cover, a hole map and new renders. Builders lose the XIAO's pre-soldered convenience.
- **If yes:** skip items 1–3 and design the board instead, starting from [the N20's hole map](../../n20/docs/perfboard.md). Check the Super Mini's pin choices for the servo signal in `firmware/main/board.h` (on the N20 the driver uses GPIO18/20/19).

### 7. The direction switch

**Decided 2026-12-04: dropped**, as on the N20. The rev B pod has no switch hole, and the firmware's Super Mini pin map already has no switch.

The N20 dropped SW1 (it never arrived, and the drive runs forward). The firmware supports boards without a switch (`BOARD_HAS_DIR_SWITCH 0`), and the web app can still reverse.

- Keep it if students use reverse from the panel. Drop it to save three wires (W9, W10, and SW1's ground) and a hole, and to simplify the pod.

### 8. The speed knob on the board

**Decided 2026-12-04: yes**, an RK097N on the perfboard in the N20's holes (J10–J12), its shaft through the cover. The pod holds only the button.

With 6, the knob could move onto the perfboard as on the N20 (an RK097N through the cover). The pod would then hold only the button. Without 6, the pod's 9 mm pot stays.

### 9. Clamps with socket cap screws

The N20's clamps use M3 socket cap screws in flat-bottomed counterbores, with the 5/8 clamp's screws moved out to 10.6 mm to thicken the wall beside the bore. The MG90S's 5/8 clamp uses thread-forming flat heads whose heads reach 13.4 mm when tight, against the 13.5 mm limit. A head backed out more than about 4 mm hits the side wall.

- Put the N20 clamp geometry on the MG90S's spline base (spline pocket and horn screw in place of the D-bore and set screw). Recheck the swept radius with a swept-cylinder intersection, as `AGENTS.md` asks for the N20's clamp. The mount's side walls would need the N20's 0.6 mm relief (15.3 mm) if the heads pass 13.5 mm.

### 10. PETG

The N20 prints in PETG, which takes flexing better (its snap fits bend 2–2.5% against PETG's yield of about 4–5%). The MG90S has no snap fits, so PLA still works for the mount and pod. PETG mainly helps the clamps and adapters (thread-forming screws and the split cap), and it changes hole sizes, so the dowel gauges and the fit coupon need reprinting in PETG to set `fit_clear` and `hole_clear`.

### 11. A step-by-step wiring guide

The N20 has [`wiring-steps.md`](../../n20/docs/wiring-steps.md), with one picture and a "Do this" list per wire. For classroom builders this may matter more than any CAD change. Write it after the wiring is settled (after 6), so the pictures don't have to be redone.

## Part 3: position sensing

### 12. An index sensor (optional)

The N20 with its Hall encoder can record a story by turning the shaft by hand and play it back closed-loop (2026-11-08). The MG90S can't: a continuous-rotation servo has no position feedback, and its gearbox is hard to turn by hand anyway.

A cheap partial step: a small magnet in the side of the adapter and a Hall switch in the mount wall, giving one pulse per turn. That would let the firmware:

- home the cam to a known position at the start of a story;
- count turns and correct drift in open-loop stories (the servo's speed changes with load and stop trim);
- detect a stall (no pulse when one is due).

It wouldn't give hand recording. It needs a free GPIO, a magnet pocket in each adapter that stays inside the 13.5 mm swept radius, and a sensor pocket in the wall outside it. The firmware would need a new input; nothing in `encoder.c` covers it yet. If hand recording is what's wanted, the N20 is the drive for it.

## Build findings

Record what the first MG90S build turns up here: what didn't fit, what was hard to reach, what broke. Note the date and which item above (if any) it affects.

| Date | Finding | Affects |
|---|---|---|
| | | |

## Checklist for the CAD work

The design moved to SolidCraft on 2026-12-07 ([`cad/solidcraft/rev-b`](../cad/solidcraft/rev-b/README.md)); Fusion's *Cam Rotation Starter* is frozen at version 53 as rev A's record.

- [ ] Decide 6–10, and whether to do 12.
- [ ] Part 1 changes (or the perfboard design, if 6 is yes) in the SolidCraft design.
- [ ] `inspect.interference` across the design after moving anything.
- [ ] Clearances: the 13.5 mm swept radius around the servo axis, the pod's 23 × 34 × 22 mm interior.
- [ ] The cut list, the wire list and the schematic (bump the REV). `wires.py` works on rev A's Fusion design only.
- [ ] STLs through `export_stl.json` and `orient_stl.py`, then `preview_stl.py`. New images for rev B: `photo.py` / `steps.py` work on rev A's Fusion design only.
- [ ] Update [`cad/README.md`](../cad/README.md) with the design's commit, and tag `v1.1-mg90s` (or `v2.0-mg90s` if 6 is yes) once a unit is built from it.
