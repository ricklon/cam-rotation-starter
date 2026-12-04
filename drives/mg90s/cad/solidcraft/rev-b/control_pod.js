// MG90S rev B Control_Pod, built natively in SolidCraft from user parameters.
// Parameters and features only; build.js turns them into the command script.
// Same world frame as servo_mount.js: the pod screws to the mount's +Y face (y = half_w).
//
// Rev B keeps the pod's controls (12 mm button in the bottom wall, direction switch and speed pot in
// the front panel) and drops the Fusion history's leftovers: the plugged old front-panel button hole
// (its plug stood 0.025 mm proud of the panel) and the two overlapping wire notches, now one.

const P = [
  ['half_w', '20.675 mm', 'mount axis to its +Y face, where the pod sits'],
  ['end_x0', '-17.2 mm', 'back frame, -X end (the -X end of the mount)'],
  ['wall_x1', '22 mm', 'back frame, +X end (the end of the mount side walls)'],
  ['back_t', '2.5 mm', 'back frame thickness'],
  ['shell_x0', '-11 mm', 'pod shell, -X side'],
  ['shell_x1', '16 mm', 'pod shell, +X side'],
  ['shell_z0', '-6 mm', 'pod shell, bottom (base end)'],
  ['shell_z1', '32 mm', 'pod shell, top (wall-face end)'],
  ['pod_depth', '24 mm', 'mount face to the front panel face'],
  ['pod_wall', '2 mm', 'shell wall thickness'],
  ['panel_t', '2 mm', 'front panel thickness'],
  ['pod_x0', '-14.1 mm', 'pod screws, -X column (match the mount)'],
  ['pod_x1', '19.1 mm', 'pod screws, +X column'],
  ['pod_z_top', '28 mm', 'pod screws, upper row'],
  ['pod_z0', '8 mm', 'pod screw, -X lower'],
  ['pod_z1', '-2 mm', 'pod screw, +X lower'],
  ['pod_screw_d', '3.4 mm', 'M3 clearance in the back frame'],
  ['btn12_x', '7 mm', '12 mm button, X'],
  ['btn12_y', '32.7 mm', '12 mm button, Y (out from the axis)'],
  ['btn12_hole', '12.2 mm', '12 mm button hole, in the bottom wall'],
  ['pod_sw_x', '-4 mm', 'direction switch, X'],
  ['pod_sw_z', '5 mm', 'direction switch, Z'],
  ['pod_sw_hole', '6.2 mm', 'direction switch hole (MTS-103, 6 mm bushing)'],
  ['pod_pot_x', '2.5 mm', 'speed pot, X'],
  ['pod_pot_z', '21 mm', 'speed pot, Z'],
  ['pod_pot_hole', '7.2 mm', 'speed pot hole (M7 bushing)'],
  ['notch_x0', '-14 mm', 'wire notch, -X (over the mount pod wire groove)'],
  ['notch_x1', '-8 mm', 'wire notch, +X'],
  ['notch_z0', '-4.6 mm', 'wire notch, lower'],
  ['notch_z1', '2 mm', 'wire notch, upper'],
  ['notch_depth', '8 mm', 'wire notch, out from the mount face'],
  ['pod_front', 'half_w + pod_depth', 'front panel face (derived)'],
];

function build({ cmd, box, cyl }) {

  box('Back frame', 'new', ['end_x0', 'wall_x1'], ['half_w', 'half_w + back_t'], ['shell_z0', 'shell_z1'], { body_name: 'Control_Pod' });
  box('Shell', 'join', ['shell_x0', 'shell_x1'], ['half_w', 'pod_front'], ['shell_z0', 'shell_z1']);
  box('Inside', 'cut', ['shell_x0 + pod_wall', 'shell_x1 - pod_wall'], ['half_w - 1 mm', 'pod_front - panel_t'], ['shell_z0 + pod_wall', 'shell_z1 - pod_wall']);
  for (const [n, x, z] of [['Pod screw 1', 'pod_x0', 'pod_z0'], ['Pod screw 2', 'pod_x1', 'pod_z1'], ['Pod screw 3', 'pod_x0', 'pod_z_top'], ['Pod screw 4', 'pod_x1', 'pod_z_top']])
    cyl(n, 'cut', 'pod_screw_d', 'back_t + 2 mm', [x, 'half_w - 1 mm', z], [0, 1, 0]);
  cyl('Switch hole', 'cut', 'pod_sw_hole', 'panel_t + 2 mm', ['pod_sw_x', 'pod_front - panel_t - 1 mm', 'pod_sw_z'], [0, 1, 0]);
  cyl('Pot hole', 'cut', 'pod_pot_hole', 'panel_t + 2 mm', ['pod_pot_x', 'pod_front - panel_t - 1 mm', 'pod_pot_z'], [0, 1, 0]);
  cyl('Button hole', 'cut', 'btn12_hole', 'pod_wall + 2 mm', ['btn12_x', 'btn12_y', 'shell_z0 - 1 mm']);
  box('Wire notch', 'cut', ['notch_x0', 'notch_x1'], ['half_w - 1 mm', 'half_w + notch_depth'], ['notch_z0', 'notch_z1']);
}

module.exports = { name: 'Control_Pod', P, build };
