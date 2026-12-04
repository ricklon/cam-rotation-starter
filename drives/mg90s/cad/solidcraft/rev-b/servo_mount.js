// MG90S rev B Servo_Mount, built natively in SolidCraft from user parameters.
//
// Parameters and features only; build.js turns them into the command script.
//
// World frame, as in the Fusion design: the servo's output axis is Z through the origin, the wall
// face (the box wall side, printed face down) is at z = wall_face, the base is at -Z, the control
// pod is on the +Y side and the perfboard on the -Y side.
//
// Rev B drops everything the loose-wired electronics needed (XIAO and PD pockets, their tie
// tunnels, the C1 and D1 seats) and carries the N20 rev C perfboard seat over instead.

const P = [
  // name, expression, comment
  ['base_z', '-10.4 mm', 'outside face of the base (the top as printed)'],
  ['mount_h', '48.6 mm', 'base outside face to the wall face'],
  ['wall_face', 'base_z + mount_h', 'the face that goes against the box wall'],
  ['base_t', '4 mm', 'base plate thickness'],
  ['end_x0', '-17.2 mm', '-X end of the base and side walls'],
  ['base_x1', '27.8 mm', '+X end of the base'],
  ['wall_x1', '22 mm', '+X end of the side walls'],
  ['half_w', '20.675 mm', 'axis to the outside of a side wall'],
  ['wall_t', '6 mm', 'side wall thickness; inner faces stay 14.675 mm from the axis'],
  ['plate_t', '6 mm', 'wall-mount flange thickness'],
  ['flange_l', '109 mm', 'flange length along X'],
  ['flange_r', '4 mm', 'flange corner radius'],
  ['wall_screw_x', '42 mm', 'wall screw holes, either side of the axis'],
  ['wall_screw_d', '7 mm', 'wall screw hole diameter (#14 screw)'],
  // The bushings (shared_parts.js) set the bore and the recess.
  ['bush_od', '29 mm', 'bushing OD; the mount bore is bush_od + bush_fit'],
  ['bush_fit', '0.2 mm', 'diametral clearance of the bushing in the mount bore'],
  ['bush_flange_dia', 'bush_od + 5 mm', 'bushing flange OD'],
  ['bush_flange_thk', '1.5 mm', 'bushing flange thickness'],
  ['bush_flats', '28.8 mm', 'flange flats, parallel to the mount side walls'],
  ['bush_recess_clear', '0.4 mm', 'diametral clearance of the flange recess'],
  ['bore_d', 'bush_od + bush_fit', 'bushing bore; the assembled 5/8 clamp drops through it (derived)'],
  ['recess_d', 'bush_flange_dia + bush_recess_clear', 'bushing flange recess in the wall face (derived)'],
  ['recess_flats', 'bush_flats + 0.56 mm', 'recess flats, parallel to the side walls (derived)'],
  ['recess_depth', 'bush_flange_thk + 0.1 mm', 'recess depth: the flange sits 0.1 mm below the wall face (derived)'],
  ['servo_x0', '-6.6 mm', 'servo body opening in the base, -X end'],
  ['servo_x1', '17.2 mm', 'servo body opening in the base, +X end'],
  ['servo_w', '13.2 mm', 'servo body opening width'],
  ['tab_x0', '-8.7 mm', 'servo tab screw hole, -X'],
  ['tab_x1', '19.3 mm', 'servo tab screw hole, +X'],
  ['tab_d', '1.8 mm', 'servo tab screw pilot'],
  ['inner_r', '2 mm', 'fillet where the side walls meet the base'],
  ['edge_ch', '0.4 mm', 'edge chamfer on the base and the wall face'],
  ['pod_x0', '-14.1 mm', 'control pod screws, -X column'],
  ['pod_x1', '19.1 mm', 'control pod screws, +X column'],
  ['pod_z_top', '28 mm', 'control pod screws, row near the wall face'],
  ['pod_z0', '8 mm', 'control pod screw, -X lower'],
  ['pod_z1', '-2 mm', 'control pod screw, +X lower'],
  ['pod_pilot_d', '2.6 mm', 'M3 pilot for the pod screws'],
  ['pod_pilot_depth', '5.6 mm', 'pod pilot depth (pod_pilot_depth)'],
  ['servo_groove_x', '-12.5 mm', 'servo lead groove centre, -Y face'],
  ['servo_groove_w', '6 mm', 'servo lead groove width; its -X edge stays clear of the lower -X board screw (M2, x pb_xl + 1)'],
  ['servo_groove_top', '25.95 mm', 'servo lead groove upper end'],
  ['servo_groove_depth', '3 mm', 'servo lead groove depth'],
  ['pod_wire_x', '-12 mm', 'pod wire route centre (across the base, up the +Y face)'],
  ['pod_wire_w', '4 mm', 'pod wire route width'],
  ['pod_wire_top', '-1 mm', 'pod wire groove upper end, under the pod'],
  ['pod_wire_depth', '2.5 mm', 'pod wire route depth'],
  ['pb_cx', '5.3 mm', 'perfboard centre, X (as on the N20)'],
  ['pb_cz', '15 mm', 'perfboard centre, Z'],
  ['pb_hx', '44.5 mm', 'perfboard M2 corner holes, spacing along X'],
  ['pb_hz', '31.8 mm', 'perfboard M2 corner holes, spacing along Z'],
  ['pb_gap', '5.825 mm', 'side wall to the back of the perfboard'],
  ['pb_root', '0.675 mm', 'how far the supports start inside the wall face'],
  ['pb_pad', '5 mm', 'square support under each M2 hole'],
  ['pb_rail', '3.325 mm', 'rail at the +X end, out from the wall face'],
  ['pb_rail_z0', '-8 mm', 'rail lower end'],
  ['pb_pilot_d', '1.6 mm', 'M2 pilot for the perfboard and cover screws'],
  ['pb_pilot_depth', '9 mm', 'M2 pilot depth from the board face'],
  ['pb_y', '-(half_w + pb_gap)', 'board seat face (derived)'],
  ['pb_y0', 'pb_root - half_w', 'supports start here (derived)'],
  ['pb_xl', 'pb_cx - pb_hx/2', 'board holes, -X column (derived)'],
  ['pb_xr', 'pb_cx + pb_hx/2', 'board holes, +X column (derived)'],
  ['pb_zl', 'pb_cz - pb_hz/2', 'board holes, lower row (derived)'],
  ['pb_zu', 'pb_cz + pb_hz/2', 'board holes, upper row (derived)'],
];

function build({ cmd, box, cyl }) {

  // Base and side walls
  box('Base', 'new', ['end_x0', 'base_x1'], ['-half_w', 'half_w'], ['base_z', 'base_z + base_t'], { body_name: 'Servo_Mount' });
  box('Side wall -Y', 'join', ['end_x0', 'wall_x1'], ['-half_w', 'wall_t - half_w'], ['base_z', 'wall_face']);
  box('Side wall +Y', 'join', ['end_x0', 'wall_x1'], ['half_w - wall_t', 'half_w'], ['base_z', 'wall_face']);
  box('Servo opening', 'cut', ['servo_x0', 'servo_x1'], ['-servo_w/2', 'servo_w/2'], ['base_z - 1 mm', 'base_z + base_t + 1 mm']);
  for (const [n, x] of [['Servo tab hole -X', 'tab_x0'], ['Servo tab hole +X', 'tab_x1']])
    cyl(n, 'cut', 'tab_d', 'base_t + 2 mm', [x, 0, 'base_z - 1 mm']);
  cmd('solid.fillet', { name: 'Wall to base fillets', radius: 'inner_r', edges: [[5, -14.675, -6.4], [5, 14.675, -6.4]] });
  cmd('solid.chamfer', { name: 'Base edge chamfer', distance: 'edge_ch', edges: [[5, -20.675, -10.4], [5, 20.675, -10.4], [-17.2, 0, -10.4], [27.8, 0, -10.4]] });

  // Wall-mount flange, bushing bore and recess
  box('Wall mount flange', 'join', ['-flange_l/2', 'flange_l/2'], ['-half_w', 'half_w'], ['wall_face - plate_t', 'wall_face']);
  cmd('solid.fillet', { name: 'Flange corner rounds', radius: 'flange_r', edges: [[54.5, -20.675, 35.2], [54.5, 20.675, 35.2], [-54.5, 20.675, 35.2], [-54.5, -20.675, 35.2]] });
  cmd('solid.chamfer', { name: 'Wall face chamfer', distance: 'edge_ch', edges: [[30, -20.675, 38.2]] });
  cyl('Bushing bore', 'cut', 'bore_d', 'plate_t + 2 mm', [0, 0, 'wall_face - plate_t - 1 mm']);
  for (const [n, x] of [['Wall screw hole -X', '-wall_screw_x'], ['Wall screw hole +X', 'wall_screw_x']])
    cyl(n, 'cut', 'wall_screw_d', 'plate_t + 2 mm', [x, 0, 'wall_face - plate_t - 1 mm']);
  cyl('Recess tool', 'new', 'recess_d', 'recess_depth + 1 mm', [0, 0, 'wall_face - recess_depth'], 'Z', { body_name: 'Recess_Tool' });
  box('Recess flats', 'intersect', ['-recess_d', 'recess_d'], ['-recess_flats/2', 'recess_flats/2'], ['wall_face - recess_depth - 1 mm', 'wall_face + 2 mm'], { targets: ['Recess_Tool'] });
  cmd('solid.combine', { name: 'Bushing flange recess', target: 'Servo_Mount', tools: ['Recess_Tool'], operation: 'cut' });

  // Control pod screws (+Y face)
  for (const [n, x, z] of [['Pod pilot 1', 'pod_x0', 'pod_z0'], ['Pod pilot 2', 'pod_x1', 'pod_z1'], ['Pod pilot 3', 'pod_x0', 'pod_z_top'], ['Pod pilot 4', 'pod_x1', 'pod_z_top']])
    cyl(n, 'cut', 'pod_pilot_d', 'pod_pilot_depth', [x, 'half_w', z], [0, -1, 0]);

  // Wire routes: the servo lead up the -Y face; the pod's wires down the +Y face and across the base
  box('Servo lead groove', 'cut', ['servo_groove_x - servo_groove_w/2', 'servo_groove_x + servo_groove_w/2'], ['-half_w - 1 mm', 'servo_groove_depth - half_w'], ['base_z - 1 mm', 'servo_groove_top']);
  box('Pod wire channel (base)', 'cut', ['pod_wire_x - pod_wire_w/2', 'pod_wire_x + pod_wire_w/2'], ['-half_w - 1 mm', 'half_w + 1 mm'], ['base_z - 1 mm', 'base_z + pod_wire_depth']);
  box('Pod wire groove (+Y face)', 'cut', ['pod_wire_x - pod_wire_w/2', 'pod_wire_x + pod_wire_w/2'], ['half_w - pod_wire_depth', 'half_w + 1 mm'], ['base_z - 1 mm', 'pod_wire_top']);

  // Perfboard seat (-Y face), as on the N20 rev C mount
  box('Perfboard rail', 'join', ['wall_x1', 'pb_xr + pb_pad/2'], ['-half_w - pb_rail', 'pb_y0'], ['pb_rail_z0', 'wall_face']);
  for (const [n, x, z0, z1] of [
    ['Perfboard support, -X lower', 'pb_xl', 'pb_zl - pb_pad/2', 'pb_zl + pb_pad/2'],
    ['Perfboard support, -X upper', 'pb_xl', 'pb_zu - pb_pad/2', 'wall_face'],
    ['Perfboard support, +X lower', 'pb_xr', 'pb_zl - pb_pad/2', 'pb_zl + pb_pad/2'],
    ['Perfboard support, +X upper', 'pb_xr', 'pb_zu - pb_pad/2', 'wall_face'],
  ]) box(n, 'join', [`${x} - pb_pad/2`, `${x} + pb_pad/2`], ['pb_y', 'pb_y0'], [z0, z1]);

  // Gussets under the lower supports (the wall face prints down, so a support's lower face overhangs)
  const gz = 'pb_zl + pb_pad/2 - 0.1 mm';
  for (const [n, x, yTop] of [['Perfboard gusset -X', 'pb_xl', 'pb_y0'], ['Perfboard gusset +X', 'pb_xr', '0.5 mm - half_w - pb_rail']]) {
    cmd('sketch.create', { plane: 'YZ', offset: `${x} - pb_pad/2`, name: `${n} sketch` });
    cmd('sketch.line', { points: [['pb_y', gz], [yTop, `${gz} + (${yTop}) - pb_y`], [yTop, gz]], closed: true });
    cmd('sketch.finish', {});
    cmd('solid.extrude', { name: n, distance: 'pb_pad', operation: 'join' });
  }

  cyl('Perfboard pilot', 'cut', 'pb_pilot_d', 'pb_pilot_depth', ['pb_xl', 'pb_y', 'pb_zl'], [0, 1, 0]);
  cmd('solid.pattern.rectangular', { name: 'Perfboard pilots', features: ['Perfboard pilot'], dir1: [1, 0, 0], count1: 2, spacing1: 'pb_hx', dir2: [0, 0, 1], count2: 2, spacing2: 'pb_hz' });
}

module.exports = { name: 'Servo_Mount', P, build };
