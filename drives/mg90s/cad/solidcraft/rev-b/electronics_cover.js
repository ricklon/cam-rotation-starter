// MG90S rev B Electronics_Cover, built natively in SolidCraft from user parameters.
// Parameters and features only; build.js turns them into the command script.
// Same world frame as servo_mount.js. The cover sits over the perfboard on the mount's -Y face and
// becomes the mount's outer -Y wall. It's the N20 rev C cover (Fusion "Cam Rotation N20" version 41,
// N20_Electronics_Cover) without the notch for the N20's motor cable: the servo's wires come up behind
// the board instead. Its posts, screw holes, open -X end, C1 and C3 holes, RV1 notch and knob wall are
// the N20's, so the N20's cover fits this board too (its notch unused); this one has no notch for the N20's cable.
//
// Board frame, as in perfboard.js and the N20's cover_rv1.py: u across the columns (column A toward the
// box wall, at +Z), v along the rows (row 17 and the USB-C ports toward -X), d up from the component
// side. In world terms x = pb_cx - v, z = pb_cz - u, y = pb_y - pb_t - d.

const P = [
  // Shared with servo_mount.js (the same expressions): the board seat.
  ['half_w', '20.675 mm', 'mount axis to its +Y face, where the pod sits'],
  ['pb_cx', '5.3 mm', 'perfboard centre, X (as on the N20)'],
  ['pb_cz', '15 mm', 'perfboard centre, Z'],
  ['pb_hx', '44.5 mm', 'perfboard M2 corner holes, spacing along X'],
  ['pb_hz', '31.8 mm', 'perfboard M2 corner holes, spacing along Z'],
  ['pb_gap', '5.825 mm', 'side wall to the back of the perfboard'],
  ['pb_y', '-(half_w + pb_gap)', 'board seat face (derived)'],
  ['pb_xl', 'pb_cx - pb_hx/2', 'board holes, -X column (derived)'],
  ['pb_xr', 'pb_cx + pb_hx/2', 'board holes, +X column (derived)'],
  ['pb_zl', 'pb_cz - pb_hz/2', 'board holes, lower row (derived)'],
  ['pb_zu', 'pb_cz + pb_hz/2', 'board holes, upper row (derived)'],
  // The board and the parts that come through the cover.
  ['pb_t', '1.6 mm', 'perfboard thickness'],
  ['pb_pitch', '2.54 mm', 'perfboard hole pitch'],
  ['pb_half_u', '19.05 mm', 'board centre to its J edge (the edge toward the base)'],
  ['pb_top', 'pb_y - pb_t', 'board component side (derived)'],
  ['c1_u', '-13.5 mm', 'C1 can centre across the columns (over A-C, rows 4-7)'],
  ['c1_v', '-9.6 mm', 'C1 can centre along the rows'],
  ['c3_u', '14.4 mm', 'C3 can centre across the columns (leads in I7/I8 bent about 3 mm toward the J edge; assumed)'],
  ['c3_v', '-4 mm', 'C3 can centre along the rows (between rows 7 and 8; assumed)'],
  ['cap_dia', '8 mm', 'C1 and C3 can diameter (measured)'],
  ['rv1_v', '2*pb_pitch', 'RV1 centre along the rows (J11, its wiper)'],
  ['rv1_axis_h', '5 mm', 'RV1 shaft centre above the board top (measured)'],
  ['rv1_bush_past', '5 mm', 'RV1 threaded bushing past the board J edge (measured)'],
  ['rv1_bush_len', '5 mm', 'RV1 M7 bushing length from its body face (assumed)'],
  ['rv1_body_w', '10 mm', 'RV1 body width along the board edge (assumed)'],
  ['rv1_body_d', '6.5 mm', 'RV1 body depth from its face back over the board (assumed)'],
  ['rv1_face', 'pb_half_u + rv1_bush_past - rv1_bush_len', 'RV1 body face, across the columns (derived)'],
  // The cover.
  ['cov_h', '9 mm', 'board top to the underside of the cover top: the post height'],
  ['cov_t', '2 mm', 'cover top thickness'],
  ['cov_len', '55.2 mm', 'cover length along X, over its end walls'],
  ['cov_side', '1.6 mm', 'end wall thickness (+X and -X)'],
  ['cov_reach_a', '20.7 mm', 'cover top past the board centre toward the A edge, where it is open'],
  ['cov_drop', '1.5 mm', 'walls reach this far below the board top, toward the mount'],
  ['cov_post_d', '5 mm', 'post diameter'],
  ['cov_screw_d', '2.4 mm', 'M2 clearance through the posts and the top'],
  ['cov_j_gap', '0.3 mm', 'board J edge to the J wall (RV1 face must not pass the J edge: rv1_face <= pb_half_u)'],
  ['cov_j_in', 'pb_half_u + cov_j_gap', 'J wall inside face, across the columns (derived)'],
  ['cov_j_wall', '2 mm', 'J wall thickness, where RV1 clamps'],
  ['cov_usb_u', '8.2 mm', 'the -X end is open from here to the A edge, over both USB-C ports'],
  ['cov_usb_trim', '0.2 mm', 'over the ports the top stops this far inside the -X end wall'],
  ['cov_part_clear', '0.5 mm', 'clearance round the parts that pass through the top'],
  ['rv1_hole', '7.2 mm', 'knob hole in the J wall, for the M7 bushing'],
  ['cov_nut_recess_d', '11.5 mm', 'recess round the knob hole outside, for the nut and washer'],
  ['cov_nut_recess', '0.8 mm', 'recess depth: the wall is cov_j_wall minus this at the nut'],
];

// opts.n20_notch: also cut the N20's motor-cable notch, to check this against the N20's cover. Not in the MG90S.
function build({ cmd, box, cyl }, opts = {}) {
  const x0 = 'pb_cx - cov_len/2', x1 = 'pb_cx + cov_len/2';
  const zj = 'pb_cz - cov_j_in', zjo = 'pb_cz - cov_j_in - cov_j_wall', za = 'pb_cz + cov_reach_a';
  const yUnder = 'pb_top - cov_h', yOut = 'pb_top - cov_h - cov_t', yBot = 'pb_top + cov_drop';

  box('Cover top', 'new', [x0, x1], [yOut, yUnder], [zj, za], { body_name: 'Electronics_Cover' });
  box('J wall', 'join', [x0, x1], [yOut, yBot], [zjo, zj]);
  box('-X end wall', 'join', [x0, `${x0} + cov_side`], [yUnder, yBot], [zj, za]);
  box('+X end wall', 'join', [`${x1} - cov_side`, x1], [yUnder, yBot], [zj, za]);
  // Three posts: the fourth corner (-X upper, A17) is under U1 and rests on its support without a screw.
  const posts = [['+X lower', 'pb_xr', 'pb_zl'], ['+X upper', 'pb_xr', 'pb_zu'], ['-X lower', 'pb_xl', 'pb_zl']];
  for (const [n, x, z] of posts)
    cyl(`Post ${n}`, 'join', 'cov_post_d', 'cov_h', [x, 'pb_top', z], [0, -1, 0]);
  for (const [n, x, z] of posts)
    cyl(`Screw hole ${n}`, 'cut', 'cov_screw_d', 'cov_h + cov_t + 2 mm', [x, 'pb_top + 1 mm', z], [0, -1, 0]);
  box('USB-C end', 'cut', [`${x0} - 1 mm`, `${x0} + cov_side + cov_usb_trim`], [`${yOut} - 1 mm`, `${yBot} + 1 mm`], ['pb_cz - cov_usb_u', `${za} + 1 mm`]);
  // C1 and C3 stand 14.5 mm tall; their tops come through the cover.
  for (const [n, u, v] of [['C1 hole', 'c1_u', 'c1_v'], ['C3 hole', 'c3_u', 'c3_v']])
    cyl(n, 'cut', 'cap_dia + 2*cov_part_clear', 'cov_t + 2 mm', [`pb_cx - (${v})`, `${yUnder} + 1 mm`, `pb_cz - (${u})`], [0, -1, 0]);
  box('RV1 notch', 'cut', ['pb_cx - rv1_v - rv1_body_w/2 - cov_part_clear', 'pb_cx - rv1_v + rv1_body_w/2 + cov_part_clear'],
    [`${yOut} - 1 mm`, `${yUnder} + 1 mm`], [`${zj} - 0.01 mm`, 'pb_cz - (rv1_face - rv1_body_d - cov_part_clear)']);
  cyl('Knob hole', 'cut', 'rv1_hole', 'cov_j_wall + 2 mm', ['pb_cx - rv1_v', 'pb_top - rv1_axis_h', `${zj} + 1 mm`], [0, 0, -1]);
  cyl('Nut recess', 'cut', 'cov_nut_recess_d', 'cov_nut_recess + 1 mm', ['pb_cx - rv1_v', 'pb_top - rv1_axis_h', `${zjo} + cov_nut_recess`], [0, 0, -1]);
  if (opts.n20_notch)
    box('N20 motor notch', 'cut', ['pb_cx + 13 mm', 'pb_cx + 20 mm'], [`${yOut} - 1 mm`, `${yBot} + 2 mm`], [`${zjo} - 1 mm`, `${zj} + 1 mm`]);
}

module.exports = { name: 'Electronics_Cover', P, build };
