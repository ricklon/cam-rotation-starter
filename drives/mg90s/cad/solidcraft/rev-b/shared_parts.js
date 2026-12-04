// The MG90S parts that rev A and rev B share, built natively in SolidCraft from user parameters:
// the adapters, the clamps and their caps, the sleeved adapter and its shim, the bushings, the fit-test
// coupon and the dowel gauges. Each is the part of Fusion's "Cam Rotation Starter": its parameter names and
// expressions as read from version 53, checked against version 52's STEP, in Fusion's positions: the
// adapters and clamps on the servo axis, the bushings in the mount's bore, the coupon and the gauges
// off to one side. build.js turns them into the command script.

const P = [
  // Dowels and fits (Fusion's names; the dowels are inch sizes, given here in mm)
  ['dowel_large', '19.05 mm', '3/4 in dowel'],
  ['dowel_mid', '15.875 mm', '5/8 in dowel'],
  ['dowel_small', '6.35 mm', '1/4 in dowel'],
  ['fit_clear', '0.3 mm', 'diametral clearance of the adapter socket over the dowel: set it from the dowel gauge (A)'],
  ['hole_clear', '0.5 mm', 'diametral clearance of the bushing bore over the dowel: set it from the dowel gauge (B)'],
  // Adapters
  ['wall', '3 mm', 'adapter socket wall'],
  ['base_thk', '6 mm', 'solid base under the dowel socket'],
  ['socket_depth', '18 mm', 'how far the dowel goes into the adapter'],
  ['spline_dia', '5 mm', 'servo spline pocket: set it from the fit-test coupon'],
  ['spline_depth', '2.8 mm', 'spline pocket depth'],
  ['horn_screw_dia', '2.2 mm', 'clearance for the servo horn screw'],
  ['horn_head_dia', '4.5 mm', 'horn screw head counterbore in the socket floor'],
  ['horn_head_depth', '1.5 mm', 'horn screw head counterbore depth'],
  ['srv_boss_h', '4 mm', 'servo gear boss height above its top face'],
  ['srv_shaft_len', '3 mm', 'servo spline height above the boss'],
  ['adapter_z', 'srv_boss_h + srv_shaft_len - spline_depth', 'bottom of the adapters (derived)'],
  ['od_large', 'dowel_large + fit_clear + 2*wall', 'adapter OD, 3/4 (derived)'],
  ['od_mid', 'dowel_mid + fit_clear + 2*wall', 'adapter OD, 5/8 (derived)'],
  ['od_small', 'dowel_small + fit_clear + 2*wall', 'adapter OD, 1/4 (derived)'],
  ['grip_screw_dia', '3.1 mm', '#4 wood screw clearance'],
  ['grip_csk', '1.3 mm', 'countersink chamfer for the #4 flat heads'],
  ['grip_z1', '11 mm', 'lower grip screw (+Y side), above the adapter bottom'],
  ['grip_z2', '19 mm', 'upper grip screw (-Y side), above the adapter bottom'],
  ['bed_chamfer', '0.4 mm', 'chamfer on bed-side edges (elephant foot relief)'],
  ['lead_chamfer', '0.6 mm', 'lead-in chamfer where dowels enter'],
  // Clamps (for sanded 5/8 and 1/4 dowels)
  ['clamp_gap', '1.5 mm', 'split clamp gap: how far under size it can take up'],
  ['clamp_relief', '0.5 mm', 'gap under the loose cap'],
  ['clamp_clear', '3.4 mm', 'cap clearance for the M3 thread-forming screws'],
  ['clamp_pilot', '2.5 mm', 'pilot for the M3 thread-forming screws'],
  ['clamp_pilot_depth', '7.5 mm', 'pilot depth below the split plane'],
  ['clamp_cbore', '5.8 mm', 'counterbore for the flat heads (5.47 mm + 0.33)'],
  ['clamp_csk_ang', '45 deg', 'countersink half angle (90 degree heads)'],
  ['clamp_R_mid', '13.25 mm', '5/8 clamp radius (the mount side walls are 14.75 mm from the axis)'],
  ['clamp_R_small', '10 mm', '1/4 clamp radius'],
  ['clamp_x_mid', '10.3 mm', '5/8 clamp screws, off the axis'],
  ['clamp_x_small', '5.6 mm', '1/4 clamp screws, off the axis'],
  ['clamp_head_y_mid', '2.8 mm', '5/8 clamp: screw head tops above the split plane (keeps the heads inside the walls)'],
  ['clamp_head_y_small', '4 mm', '1/4 clamp: screw head tops above the split plane (a number in Fusion, not a parameter)'],
  // Sleeved 3/4 adapter and shim (for a sanded 3/4 dowel)
  ['shim_wall', '1.2 mm', 'thinnest shim wall (on a nominal dowel)'],
  ['od_sleeved', '2*clamp_R_mid', 'sleeved 3/4 adapter OD (derived)'],
  ['sleeve_bore', 'dowel_large + fit_clear + 2*shim_wall', 'sleeved 3/4 adapter bore (derived)'],
  ['shim_dowel', '18.5 mm', 'MEASURED diameter of the sanded 3/4 dowel the shim is for'],
  ['shim_clear', '0.25 mm', 'shim to socket clearance'],
  ['shim_slit', '1.5 mm', 'shim slit width'],
  // Bushings (the mount's bore and recess follow these: see servo_mount.js)
  ['bush_od', '29 mm', 'bushing OD; the mount bore is bush_od + bush_fit'],
  ['bush_fit', '0.2 mm', 'diametral clearance of the bushing in the mount bore'],
  ['bush_flange_dia', 'bush_od + 5 mm', 'bushing flange OD'],
  ['bush_flange_thk', '1.5 mm', 'bushing flange thickness'],
  ['bush_flats', '28.8 mm', 'flange flats, parallel to the mount side walls'],
  ['bush_recess_clear', '0.4 mm', 'diametral clearance of the flange recess'],
  ['plate_t', '6 mm', 'wall-mount flange thickness: the bushing length'],
  // Fit-test coupon and dowel gauges (their positions, off to one side, as in Fusion)
  ['coupon_thk', '6 mm', 'fit-test coupon thickness'],
  ['gauge_thk', '4 mm', 'dowel gauge strip thickness'],
  ['gauge_label_depth', '0.5 mm', 'dowel gauge labels, engraved'],
];

const D = { dowel_large: 19.05, dowel_mid: 15.875, dowel_small: 6.35, fit: 0.3, wall: 3, z0: 4.2, base: 6, sock: 18 };

// One adapter, socket up, on the servo axis. size: large|mid|small; od, bore: expressions.
function adapter(s, { name, size, od, odv, bore, relief = true, grips = true, ring, lead = true }) {
  const { cmd, cyl } = s;
  const top = 'adapter_z + base_thk + socket_depth', floor = 'adapter_z + base_thk';
  cyl(`${name} body`, 'new', od, 'base_thk + socket_depth', [0, 0, 'adapter_z'], 'Z', { body_name: name });
  // The clamp ring goes on before the socket is cut (in Fusion it refills the socket's lead-in chamfer).
  if (ring) cyl(`${name} clamp ring`, 'join', `2*${ring}`, 'socket_depth', [0, 0, floor]);
  cyl(`${name} socket`, 'cut', bore, 'socket_depth + 1 mm', [0, 0, floor]);
  cyl(`${name} spline pocket`, 'cut', 'spline_dia', 'spline_depth + 1 mm', [0, 0, 'adapter_z - 1 mm']);
  cyl(`${name} horn screw hole`, 'cut', 'horn_screw_dia', 'base_thk + 1 mm', [0, 0, 'adapter_z - 1 mm']);
  if (relief) cyl(`${name} horn screw head`, 'cut', 'horn_head_dia', 'horn_head_depth', [0, 0, `${floor} - horn_head_depth`]);
  cmd('solid.chamfer', { name: `${name} bed chamfer`, distance: 'bed_chamfer', edges: [[odv / 2, 0, D.z0], [2.5, 0, D.z0]] });
  if (lead) cmd('solid.chamfer', { name: `${name} socket lead-in`, distance: 'lead_chamfer', edges: [[0, s.borev / 2, D.z0 + D.base + D.sock]] });
  if (grips) {
    cyl(`${name} grip screw +Y`, 'cut', 'grip_screw_dia', `${od}/2 + 1 mm`, [0, 0, 'adapter_z + grip_z1'], [0, 1, 0]);
    cyl(`${name} grip screw -Y`, 'cut', 'grip_screw_dia', `${od}/2 + 1 mm`, [0, 0, 'adapter_z + grip_z2'], [0, -1, 0]);
    cmd('solid.chamfer', { name: `${name} grip countersinks`, distance: 'grip_csk', edges: [[0, odv / 2, D.z0 + 11 + 1.55], [0, -odv / 2, D.z0 + 19 + 1.55]] });
  }
  return { top, floor };
}

// A split clamp: the adapter with a ring, split above the socket floor into the body (-Y) and a loose cap (+Y).
function clamp(s, { name, cap, od, odv, bore, borev, R, Rv, x, headY }) {
  const { cmd, box, cyl } = s;
  s.borev = borev;
  adapter(s, { name, od, odv, bore, grips: false, ring: R, lead: false });
  const floor = 'adapter_z + base_thk';
  box(`${name} gap`, 'cut', [`-${R} - 2 mm`, `${R} + 2 mm`], ['-clamp_gap/2', 'clamp_gap/2'], [floor, `${floor} + socket_depth + 1 mm`]);
  // Starting inside the gap (already empty) rather than on its face; this cut separates the cap.
  box(`${name} cap relief`, 'cut', [`-${R} - 2 mm`, `${R} + 2 mm`], [0, `${R} + 2 mm`], [floor, `${floor} + clamp_relief`]);
  cmd('body.rename', { body: `${name} (1)`, name: cap });
  const zs = 'adapter_z + 15.25 mm';
  for (const sx of [1, -1]) {
    const xs = sx > 0 ? x : `-${x}`;
    cyl(`${cap} clearance ${sx > 0 ? '+X' : '-X'}`, 'cut', 'clamp_clear', `${R} + 2 mm`, [xs, 0, zs], [0, 1, 0], { targets: [cap] });
    cyl(`${name} pilot ${sx > 0 ? '+X' : '-X'}`, 'cut', 'clamp_pilot', 'clamp_pilot_depth', [xs, 0, zs], [0, -1, 0], { targets: [name] });
    cyl(`${cap} counterbore ${sx > 0 ? '+X' : '-X'}`, 'cut', 'clamp_cbore', `${R} + 2 mm`, [xs, headY, zs], [0, 1, 0], { targets: [cap] });
    // 0.1 mm past the clearance hole, inside it, so the cone doesn't end on the hole's wall.
    cmd('solid.cone', { name: `${cap} countersink ${sx > 0 ? '+X' : '-X'}`, operation: 'cut', targets: [cap], base: [xs, headY, zs], axis: [0, -1, 0],
      diameter: 'clamp_cbore', top_diameter: 'clamp_clear - 0.2 mm', height: '(clamp_cbore - clamp_clear)/2 / tan(clamp_csk_ang) + 0.1 mm' });
  }
}

function bushing(s, { name, hole, holev }) {
  const { cmd, box, cyl } = s;
  const top = 'wall_face - (recess_depth - bush_flange_thk)';
  cyl(`${name} body`, 'new', 'bush_od', 'plate_t', [0, 0, `${top} - plate_t`], 'Z', { body_name: name });
  cyl(`${name} flange`, 'join', 'bush_flange_dia', 'bush_flange_thk', [0, 0, `${top} - bush_flange_thk`]);
  cyl(`${name} bore`, 'cut', hole, 'plate_t + 2 mm', [0, 0, `${top} - plate_t - 1 mm`]);
  cmd('solid.chamfer', { name: `${name} bed chamfer`, distance: 'bed_chamfer', edges: [[11.637, 12.392, 38.1]] });
  cmd('solid.chamfer', { name: `${name} bore lead-in`, distance: 'lead_chamfer', edges: [[holev / 2, 0, 38.1], [holev / 2, 0, 32.1]] });
  for (const sy of [1, -1])
    box(`${name} flange flat ${sy > 0 ? '+Y' : '-Y'}`, 'cut', ['-bush_flange_dia', 'bush_flange_dia'],
      sy > 0 ? ['bush_flats/2', 'bush_flange_dia'] : ['-bush_flange_dia', '-bush_flats/2'], [`${top} - bush_flange_thk`, `${top} + 1 mm`]);
}

function build(s) {
  const { cmd, box, cyl } = s;
  const comp = (n, f) => { cmd('component.create', { name: n }); f(); cmd('component.activate', { component: 'root' }); };
  const L = D.dowel_large + D.fit, M = D.dowel_mid + D.fit, S = D.dowel_small + D.fit;

  comp('Adapter_075', () => { s.borev = L; adapter(s, { name: 'Adapter_075', od: 'od_large', odv: L + 6, bore: 'dowel_large + fit_clear' }); });
  comp('Adapter_0625', () => { s.borev = M; adapter(s, { name: 'Adapter_0625', od: 'od_mid', odv: M + 6, bore: 'dowel_mid + fit_clear' }); });
  comp('Adapter_025', () => { s.borev = S; adapter(s, { name: 'Adapter_025', od: 'od_small', odv: S + 6, bore: 'dowel_small + fit_clear' }); });
  comp('Adapter_075_Sleeved', () => { s.borev = L + 2.4; adapter(s, { name: 'Adapter_075_Sleeved', od: 'od_sleeved', odv: 26.5, bore: 'sleeve_bore' }); });
  comp('Adapter_Clamp_0625', () => clamp(s, { name: 'Adapter_Clamp_0625', cap: 'Clamp_0625 cap', od: 'od_mid', odv: M + 6, bore: 'dowel_mid + fit_clear', borev: M,
    R: 'clamp_R_mid', Rv: 13.25, x: 'clamp_x_mid', headY: 'clamp_head_y_mid' }));
  comp('Adapter_Clamp_025', () => clamp(s, { name: 'Adapter_Clamp_025', cap: 'Clamp_025 cap', od: 'od_small', odv: S + 6, bore: 'dowel_small + fit_clear', borev: S,
    R: 'clamp_R_small', Rv: 10, x: 'clamp_x_small', headY: 'clamp_head_y_small' }));
  comp('Shim_075', () => {
    const z = 'adapter_z + base_thk';
    cyl('Shim', 'new', 'sleeve_bore - shim_clear', 'socket_depth - 0.5 mm', [0, 0, z], 'Z', { body_name: 'Shim_075' });
    cyl('Shim bore', 'cut', 'shim_dowel + 0.15 mm', 'socket_depth + 1 mm', [0, 0, `${z} - 1 mm`]);
    box('Shim slit', 'cut', ['5 mm', '15 mm'], ['-shim_slit/2', 'shim_slit/2'], [`${z} - 1 mm`, `${z} + socket_depth`]);
    cyl('Shim hole +Y', 'cut', 'grip_screw_dia', '15 mm', [0, 0, 'adapter_z + grip_z1'], [0, 1, 0]);
    cyl('Shim hole -Y', 'cut', 'grip_screw_dia', '15 mm', [0, 0, 'adapter_z + grip_z2'], [0, -1, 0]);
  });
  for (const [n, hole, holev] of [['Bushing_075', 'dowel_large + hole_clear', 19.55], ['Bushing_0625', 'dowel_mid + hole_clear', 16.375], ['Bushing_025', 'dowel_small + hole_clear', 6.85]])
    comp(n, () => bushing(s, { name: n, hole, holev }));

  comp('Fit_Test_Coupon', () => {
    // Corner at x -250, y -232, on the base plane (z -10.4), as in Fusion
    const X = v => `-250 mm + ${v}`, Y = v => `-200 mm + ${v}`, z0 = '-10.4 mm';
    box('Coupon plate', 'new', [X(0), X('80 mm')], [Y('-32 mm'), Y('13 mm')], [z0, `${z0} + coupon_thk`], { body_name: 'Fit_Test_Coupon' });
    const holes = [['3/4 bore -0.2', '14 mm', '0 mm', 'dowel_large + fit_clear - 0.2 mm'], ['3/4 bore', '40 mm', '0 mm', 'dowel_large + fit_clear'], ['3/4 bore +0.2', '66 mm', '0 mm', 'dowel_large + fit_clear + 0.2 mm'],
      ['1/4 bore -0.2', '8 mm', '-22 mm', 'dowel_small + fit_clear - 0.2 mm'], ['1/4 bore', '18 mm', '-22 mm', 'dowel_small + fit_clear'], ['1/4 bore +0.2', '28 mm', '-22 mm', 'dowel_small + fit_clear + 0.2 mm']];
    for (const [n, x, y, d] of holes) cyl(`Coupon ${n}`, 'cut', d, 'coupon_thk + 2 mm', [X(x), Y(y), `${z0} - 1 mm`]);
    for (const [n, x, d] of [['-0.3', '42 mm', 'spline_dia - 0.3 mm'], ['-0.2', '51 mm', 'spline_dia - 0.2 mm'], ['-0.1', '60 mm', 'spline_dia - 0.1 mm'], ['', '69 mm', 'spline_dia']])
      cyl(`Coupon spline pocket ${n}`.trim(), 'cut', d, 'spline_depth + 1 mm', [X(x), Y('-22 mm'), `${z0} - 1 mm`]);
    cmd('sketch.create', { plane: 'XY', offset: z0, name: 'Coupon corner mark sketch' });
    cmd('sketch.line', { points: [[X('-1 mm'), Y('6 mm')], [X('-1 mm'), Y('14 mm')], [X('7 mm'), Y('14 mm')]], closed: true });
    cmd('solid.extrude', { name: 'Coupon corner mark', distance: 'coupon_thk', operation: 'cut' });
    cmd('solid.chamfer', { name: 'Coupon bed chamfer', distance: 'bed_chamfer', edges: [[-247.78, -190.78, -10.4], [-197.38, -187, -10.4], [-170, -215.35, -10.4], [-220.4, -232, -10.4], [-250, -207.43, -10.4]] });
  });

  comp('Dowel_Fit_Gauge', () => {
    // Three strips, each with six holes at +0.1 ... +0.7 mm over the dowel, labelled. A is fit_clear's
    // default (+0.3), B hole_clear's (+0.5). Strip origin (Fusion): x 0, y -300 + y0, z -100.
    const strips = [['075', '3/4"', 'dowel_large', 19.05, 0], ['0625', '5/8"', 'dowel_mid', 15.875, 40], ['025', '1/4"', 'dowel_small', 6.35, 70]];
    const plus = [['+0.1', 0.1], ['+0.2', 0.2], ['+0.3 A', 0.3], ['+0.4', 0.4], ['+0.5 B', 0.5], ['+0.7', 0.7]];
    for (const [tag, label, dw, dv, y0] of strips) {
      const n = `Dowel_Gauge_${tag}`;
      const Y = v => `-300 mm + ${y0 + v} mm`;
      const len = `12.5 mm + ${dw} + 1.6 mm + 5*(${dw} + 4.2 mm) + 2.1 mm`, wid = `6.85 mm + ${dw} + 2.85 mm`;
      box(`${n} strip`, 'new', [0, len], [Y(0), `${Y(0)} + ${wid}`], ['-100 mm', '-100 mm + gauge_thk'], { body_name: n });
      plus.forEach(([t, d], i) => cyl(`${n} hole ${t}`, 'cut', `${dw} + ${d} mm`, 'gauge_thk + 2 mm',
        [`12.5 mm + ${dw}/2 + 1.6 mm + ${i}*(${dw} + 4.2 mm)`, `${Y(0)} + 6.85 mm + ${dw}/2`, '-101 mm'], 'Z', { targets: [n] }));
      cmd('sketch.create', { plane: 'XY', offset: '-100 mm + gauge_thk', name: `${n} labels` });
      cmd('sketch.text', { text: label, at: ['6 mm', `${Y(0)} + 6.85 mm + ${dw}/2 - 3.67 mm`], height: 4, font: 'Arial', align: 'center' });
      plus.forEach(([t], i) => cmd('sketch.text', { text: t, at: [`12.5 mm + ${dw}/2 + 1.6 mm + ${i}*(${dw} + 4.2 mm)`, `${Y(0)} + 1.12 mm`], height: 2.4, font: 'Arial', align: 'center' }));
      cmd('solid.extrude', { name: `${n} labels`, distance: '-gauge_label_depth', operation: 'cut', targets: [n] });
    }
  });
}

module.exports = { name: 'Shared parts', P, build, raw: true };
