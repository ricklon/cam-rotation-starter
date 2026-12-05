// MG90S rev B Panel_Fit_Coupon, built natively in SolidCraft from user parameters.
// Parameters and features only; build.js turns them into the command script.
// The bottom end of the rev B Control_Pod: its bottom wall with the 12 mm button hole, and the side walls
// and front panel round it, cut off coupon_h above the outside of that wall. Fit the button and tighten
// its 13.8 mm nut before printing the pod: the nut's centre is shell_x1 - pod_wall - btn12_x = 7 mm from
// the +X wall. Same expressions as control_pod.js, moved coupon_dx along X so it stands clear of the pod.

const P = [
  // Shared with control_pod.js (the same expressions).
  ['half_w', '20.675 mm', 'mount axis to its +Y face, where the pod sits'],
  ['shell_x0', '-11 mm', 'pod shell, -X side'],
  ['shell_x1', '16 mm', 'pod shell, +X side'],
  ['shell_z0', '-6 mm', 'pod shell, bottom (base end)'],
  ['pod_depth', '24 mm', 'mount face to the front panel face'],
  ['pod_wall', '2 mm', 'shell wall thickness'],
  ['panel_t', '2 mm', 'front panel thickness'],
  ['btn12_x', '7 mm', '12 mm button, X'],
  ['btn12_y', '32.7 mm', '12 mm button, Y (out from the axis)'],
  ['btn12_hole', '12.2 mm', '12 mm button hole, in the bottom wall'],
  ['pod_front', 'half_w + pod_depth', 'front panel face (derived)'],
  // The coupon.
  ['coupon_h', '10 mm', 'panel fit coupon: height from the outside of the bottom wall'],
  ['coupon_dx', '45 mm', 'panel fit coupon: offset along X from the pod, to stand clear of it'],
];

function build({ box, cyl }) {
  const x0 = 'coupon_dx + shell_x0', x1 = 'coupon_dx + shell_x1', zt = 'shell_z0 + coupon_h';
  box('Coupon shell', 'new', [x0, x1], ['half_w', 'pod_front'], ['shell_z0', zt], { body_name: 'Panel_Fit_Coupon' });
  box('Coupon inside', 'cut', [`${x0} + pod_wall`, `${x1} - pod_wall`], ['half_w - 1 mm', 'pod_front - panel_t'], ['shell_z0 + pod_wall', `${zt} + 1 mm`]);
  cyl('Coupon button hole', 'cut', 'btn12_hole', 'pod_wall + 2 mm', ['coupon_dx + btn12_x', 'btn12_y', 'shell_z0 - 1 mm']);
}

module.exports = { name: 'Panel_Fit_Coupon', P, build };
