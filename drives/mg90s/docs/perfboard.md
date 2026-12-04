# Perfboard: MG90S drive electronics (rev B)

Rev B puts the MG90S's electronics on the same **ElectroCookie mini solderable breadboard** (1/4 size, 38.1 × 50.8 mm) as the N20 drive, on the same seat on the mount's −Y face ([change request item 6](change-request-rev-b.md#6-perfboard-and-esp32-c6-super-mini)). The XIAO, its pockets and the loose harness are gone. **This page describes rev B, which isn't built yet.** The [wiring page](wiring.md), the cut list and the print files in [`cad/stl`](../cad/stl/README.md) still describe rev A, the loose-wired XIAO drive tagged `v1.0-mg90s`.

The perfboard carries:

- the USB-C PD trigger board (U1)
- the ESP32-C6 Super Mini (U2)
- the diode D1
- C1, the 470 µF bulk capacitor on the 5 V bus, standing
- C3, a 470 µF hold-up capacitor for the Super Mini (new on the MG90S, as on the N20)
- the speed knob RV1, an RK097N pot, which moves here from the pod
- R1, the 330 Ω resistor in the servo signal, lying flat

Two things come to it from the mount: the servo's three leads (W24–W26) and the button's two (W6, W11). **Wire and link IDs on this page follow the N20's**, so a link has the same ID, holes and length on both drives. They don't match rev A's: there, W1, W2, W4 and W5 are the servo's leads and the XIAO's ground. The **direction switch is gone**, as on the N20 (decided 2026-12-04, [item 7](change-request-rev-b.md#7-the-direction-switch)): the drive runs forward from the panel, and the web app can still reverse. The **pod now holds only the button** ([item 8](change-request-rev-b.md#8-the-speed-knob-on-the-board)).

**Built to share the N20's parts.** The board, its orientation and its hole names are the N20's, and every part the two drives share sits in the same holes: U1, U2, D1, C1, C3, RV1 and the eight links that stay. So the cover is the N20's too. Rev B's `Electronics_Cover` ([in SolidCraft](../cad/solidcraft/rev-b/README.md#the-electronics-cover)) is the N20's `N20_Electronics_Cover` without the notch for the N20's motor cable. It has the same posts, the same open −X end over both USB-C ports, the same holes for C1 and C3, and the same notch and hole for RV1. Built with that notch, it matches the N20's cover (Fusion *Cam Rotation N20* version 41) exactly, so an [N20 cover](../../n20/cad/stl/README.md) fits this board too, its notch unused. Neither cover touches the rev B mount or pod in CAD. **None of this has been test-fitted on a real board yet.** The N20's [perfboard page](../../n20/docs/perfboard.md) and its [step-by-step wiring guide](../../n20/docs/wiring-steps.md) cover the shared steps in more detail, with pictures.

![Hole map of the MG90S perfboard, component side, row 1 at the top and column A at the left. The Super Mini U2 straddles the centre channel in rows 8 to 17 with header pins at D12 GPIO18, D13 GPIO19, D14 GPIO20, D15 3V3, D16 GND, D17 5V and H11 to H15 GPIO4, GPIO3, GPIO2, GPIO1 and GPIO0; its USB-C port is past row 17. The PD board U1 lies over columns A to C, rows 9 to 17, with W1 and W2 from its pads to A7 and A8. D1 stands at A3 with its cathode lead in A2. C1 stands over columns A to C, rows 4 to 7, leads to C7 and B4. C3 stands over I7 and I8. RV1 stands on J10 to J12 with its shaft off the right-hand edge. R1 lies flat across the channel from E5 to H5. Dashed lines show the eight underside links in their colours: W16, W18, W4, W17, W5, W21, W22 and W23. Rings mark the wires that come in from the underside: the servo's orange W24 at I5, red W25 at E3 and brown W26 at E4, and the button's W6 at I14 and W11 at J8.](images/perfboard.svg)

The hole map and the net check behind it come from [`perfboard.js`](../cad/solidcraft/rev-b/perfboard.js). Change the layout there, run `node perfboard.js`, and it checks that every net is joined, that nothing is shorted, and that no hole is used twice or under a module, before redrawing the map.

## The board

The same board as the N20's, drawn the same way. Here is the short version; the N20's [perfboard page](../../n20/docs/perfboard.md#the-board) has the full description.

- **Strips:** each row is two strips of five joined holes, **A–E** and **F–J**, either side of a centre channel. There are no power rails.
- **Mounting:** three of the four M2 corner holes, 44.5 × 31.8 mm apart. The fourth, A17, is under U1.
- **The underside print is mirrored** (A↔J, B↔I, C↔H, D↔G, E↔F). This page names holes by the **component side**.
- **On the drive** row 1 points to +X and column A toward the box wall, so the USB-C end (row 17) is at −X.

## Connections

| From | To | Net |
|---|---|---|
| U1 + | servo red (W25), C1 +, D1 anode | +5V |
| D1 cathode | U2 5V pin, C3 + | +5V, Super Mini side |
| U1 − | servo brown (W26), C1 −, U2 GND, C3 −, S1 lead B (W11) | GND |
| U2 GPIO18 | R1 → servo orange (W24) | SERVO_SIG |
| U2 GPIO1 | S1 lead A (W6) | BTN |
| U2 GPIO4 | RV1 pin 2 (wiper) | SPEED |
| U2 3V3 | RV1 pin 1 | +3V3 |
| U2 GPIO3 | RV1 pin 3 (driven low by the firmware) | KNOB_LO |

## Parts

| Ref | Part | Where |
|---|---|---|
| U1 | USB-C PD trigger board, set to 5 V, screw terminal removed | Over columns A–C, rows 9–17, USB-C past row 17, on two 3 mm double-sided foam pads. No pins: W1 and W2 run from its + and − pads down to A7 and A8. **Go by the + and − printed on your board**, and check + reads +5 V against − before soldering. |
| U2 | ESP32-C6 Super Mini, component side up, USB-C past row 17 | Straddles the channel, rows 8–17. **Fit header pins only at D12–D17** (GPIO18, GPIO19, GPIO20, 3V3, GND, 5V) **and H11–H15** (GPIO4, GPIO3, GPIO2, GPIO1, GPIO0), as on the N20, and pull the others out of the strips with pliers. Pins at D8 and H8 would join the module's pins there to the two GND strips, and H10 (GPIO5) to the 3V3 strip. D9–D11 and H9 aren't needed. GPIO19, GPIO20, GPIO2 and GPIO0 are pinned only to hold the module: nothing else is in their strips. |
| D1 | 1N5817 Schottky, standing | Anode lead in A3, banded end up; the cathode lead bends over and down into A2. |
| C1 | 470 µF electrolytic, 8 × 13 mm, ≥ 10 V, standing | Over columns A–C, rows 4–7, 1.5 mm off the board. **+ (long leg) in C7, − (stripe) in B4**, leads sleeved: they cross the pads of rows 5 and 6. Its top comes through the cover's 9 mm hole. |
| C3 | 470 µF electrolytic, 8 × 13 mm, ≥ 6.3 V (10 V preferred), standing | Over I7/I8, its centre about 3 mm toward the J edge. **+ in I7, − (stripe) in I8.** Its top comes through the cover's other 9 mm hole. Not to be confused with hole C3. |
| RV1 | RK097N-style 10 kΩ linear pot, standing, shaft parallel to the board | Pins in J10 (pin 1, 3V3 end), J11 (pin 2, wiper), J12 (pin 3, low end). The shaft points off the J edge through the cover's Ø7.2 mm hole, held by its nut. The N20's page has the [measured sizes](../../n20/docs/perfboard.md#where-it-goes). |
| R1 | 330 Ω, ¼ W, lying flat | **E5 to H5**, across the channel (0.5" lead spacing), flat on the board. |

The knob turns the same way as on the N20: pin 3 is on GPIO3, so the firmware inverts the reading (`KNOB_REVERSED` in `firmware/main/board.h`) and clockwise is faster.

## Strips used

| Strip | Net | Holes |
|---|---|---|
| 2 left | +5V, Super Mini side (D1 cathode) | A2 D1 cathode · B2 link W17 · C2 link W22 |
| 3 left | +5V | A3 D1 anode · C3 link W16 · E3 **W25** servo red |
| 4 left | GND | B4 C1 − · C4 link W18 · E4 **W26** servo brown |
| 5 left | GPIO18 to R1 | C5 link W5 · E5 R1 |
| **7 left** | **+5V bus** | A7 **W1** from U1 + · B7 link W16 · C7 C1 + |
| **8 left** | **GND bus** | A8 **W2** from U1 − · B8 link W18 · C8 link W4 |
| 12 left | GPIO18 | D12 pin · C12 link W5 |
| 15 left | +3V3 | D15 pin · A15 link W21 |
| 16 left | GND | D16 pin · C16 link W4 · A16 link W23 |
| 17 left | +5V, Super Mini side | D17 pin · C17 link W17 |
| 5 right | SERVO_SIG (R1 to the servo) | H5 R1 · I5 **W24** servo orange |
| 7 right | +5V, Super Mini side (C3 +) | I7 C3 + · H7 link W22 |
| 8 right | GND (C3 −) | I8 C3 − · H8 link W23 · J8 **W11** from the button |
| 10 right | +3V3, RV1 end | J10 RV1 pin 1 · I10 link W21 |
| 11 right | SPEED (GPIO4) | H11 pin · J11 RV1 pin 2 |
| 12 right | KNOB_LO (GPIO3) | H12 pin · J12 RV1 pin 3 |
| 14 right | BTN (GPIO1) | H14 pin · I14 **W6** from the button |

Strips 13 and 14 left and 13 and 15 right hold only a header pin. Strips 1 and 6 left and 1–4, 6, 9 and 16–17 right are unused, and so is strip 9–11 left under U1. Keep the corner holes A1, J1, A17 and J17 empty: the M2 screw heads and supports cover their pads.

## Links (underside)

Eight links of 30 AWG stranded wire on the underside, each from hole to hole. They are eight of the N20's twelve, in the same holes and lanes, so they have the same cut lengths. The hole map shows which holes each joins, not its route: lay them along the N20's lanes (its [hole map](../../n20/docs/perfboard.md) shows them). The N20's W12, W13, W30 and W31 went to the DRV8833 and the encoder, and aren't needed here.

| Link | Colour | From | To | Job | Cut |
|---|---|---|---|---|---|
| W16 | red | B7 (5V bus) | C3 | +5V to D1's anode and the servo's red lead | 25 mm |
| W18 | black | B8 (GND bus) | C4 | GND to C1 − and the servo's brown lead | 25 mm |
| W4 | black | C8 (GND bus) | C16 (Super Mini GND) | GND to the Super Mini | 40 mm |
| W17 | red | B2 (D1 cathode) | C17 (Super Mini 5V) | +5V to the Super Mini, through D1 | 60 mm |
| W5 | green | C12 (GPIO18) | C5 | The servo signal, to R1 | 35 mm |
| W21 | yellow | A15 (3V3) | I10 (RV1 pin 1) | 3V3 end of the knob | 55 mm |
| W22 | red | C2 (D1 cathode) | H7 (C3 +) | +5V, Super Mini side, to the hold-up capacitor | 50 mm |
| W23 | black | A16 (GND) | H8 (C3 −, the button's GND) | GND to C3 and the button | 65 mm |

W16 and W18 carry the servo's current. At a 1 A stall, 25 mm of 30 AWG drops less than 10 mV, so they needn't be heavier. Lay each link as on the N20: solder one end, press it flat along its lane, tape the corners down, then solder the far end.

## Wires from the mount

The servo's leads and the button's leads come up the servo-lead groove on the mount's −Y face, behind the board. They run in the 5.8 mm gap behind it to their holes, and each goes in **from the underside** and is soldered on the component side.

| Wire | Colour | From | To | Routed | Cut |
|---|---|---|---|---|---|
| W24 | orange | servo signal lead | I5 (R1 → GPIO18) | about 71 mm | **trim to 95** |
| W25 | red | servo + lead | E3 (+5V) | about 91 mm | **trim to 120** |
| W26 | brown | servo − lead | E4 (GND) | about 88 mm | **trim to 115** |
| W6 | white | S1 lead A | I14 (GPIO1) | about 137 mm | **170**, from the button |
| W11 | black | S1 lead B | J8 (GND) | about 154 mm | **190**, from the button |

The routed lengths are **estimates**, not routes measured in a model: straight runs between points on the rev B mount, from where the servo's cable leaves its case, or from the button, as the rev A cut list measured them. The cut lengths follow the usual rule (× 1.15 + 10 mm, rounded up to 5 mm). Cut the servo's leads long and trim them to fit.

Use the button's own leads (150 mm) if they reach; by these estimates W11 won't, and W6 may not. Otherwise, as on the N20, cut them to about 30 mm and splice 30 AWG on inside the pod (white to one lead, black to the other: they're interchangeable), with the two joints staggered and each under heat-shrink. The pod no longer unplugs: to take it off, unsolder W6 and W11 at the board.

**The servo's cable has no strain relief yet** ([item 4](change-request-rev-b.md#part-1-fixes-to-carry-over)). Its leads are soldered to the board, and the cable lies loose in the groove between the servo and the board. Don't let the board hang on it while the cover is off.

## Firmware

The firmware already has this pin map: the MG90S build for the Super Mini, with the servo on GPIO18, the button on GPIO1, the knob on GPIO4 with GPIO3 as its low end, and no direction switch (`firmware/main/board.h`). Build it with the `sdkconfig.supermini` fragment and without `sdkconfig.n20`:

```sh
idf.py -B build/mg90s-supermini -D SDKCONFIG=build/mg90s-supermini/sdkconfig -D SDKCONFIG_DEFAULTS="sdkconfig.defaults;sdkconfig.supermini" build
```

The boot log should say `ready (mg90s drive, supermini-c6 board)`. **CI doesn't build this combination** (it builds MG90S on the XIAO, and the N20 on both boards), and it hasn't been built for rev B yet.

## Terminal check

Before power, check every row for continuity, and that +5V, the Super Mini's 5 V, +3V3 and GND aren't joined to each other or to the strip next door.

| Strip | Wires landing here | Count |
|---|---|---|
| 7 left (5V bus) | W1 · C1 + · W16 | 3 |
| 8 left (GND bus) | W2 · W18 · W4 | 3 |
| 3 left (+5V) | D1 anode · W16 · W25 servo red | 3 |
| 4 left (GND) | C1 − · W18 · W26 servo brown | 3 |
| 2 left (D1 cathode) | D1 cathode · W17 · W22 | 3 |
| 5 left / 5 right (servo signal) | W5 · R1 / R1 · W24 servo orange | 2 / 2 |
| 8 right (C3 −) | C3 − · W23 · W11 | 3 |
| 14 right (GPIO1) | pin · W6 | 2 |

## Build order

1. Desolder U1's screw terminal and set its switches to 5 V. Pull the unused pins out of the Super Mini's header strips (see [Parts](#parts)), fit them to the module using the perfboard as a jig, and solder them to the module only.
2. Stand D1 in A3 and A2, banded end up.
3. Solder the eight links on the underside: W16, W18, W5, W4, W22, W21, W17, W23.
4. Lay R1 flat from E5 to H5. Stand RV1 in J10–J12, its shaft off the J edge.
5. Solder the Super Mini onto the board.
6. Stick U1 down on its foam pads, USB-C past row 17 beside the Super Mini's, and solder W1 and W2 from its pads to A7 and A8.
7. On the drive: bring the servo's three leads and the button's two up behind the board and push each through its hole from the underside: W25 into E3, W26 into E4, W24 into I5, W6 into I14, and **W11 into J8 first**, because C3 stands over it. Solder them on the component side.
8. Stand C3 over I7/I8 (+ in I7) and C1 over columns A–C, rows 4–7 (+ in C7, − in B4, leads sleeved).
9. Check every row of the [terminal check](#terminal-check), then fit the cover (rev B's, or an N20 one), its three M2 × 20 screws and RV1's nut as on the N20.

## Still to do

- **Test-fit the cover** on a rev B mount and board. It clears the mount in CAD, but RV1's body and C3's position are still assumed (as on the N20), and nothing has been built. The cover has no print file yet: see [Print files](../cad/solidcraft/rev-b/README.md#not-done-yet).
- **Inrush.** C1 and C3 together are 940 µF, charged through the PD board when the cable goes in. The N20's [notes on that](../../n20/docs/wiring.md#why-its-wired-this-way) apply here too: test with the charger you'll use, and drop C3 (or C1) to 220 µF if it cycles.
- **Switch the wiring page over:** once rev B is built, the [wiring page](wiring.md), [`cut-list.csv`](cut-list.csv), the [schematic](images/schematic.svg), the [assembly guide](assembly.md) and the parts list move to rev B, and the print files are exported from SolidCraft.
