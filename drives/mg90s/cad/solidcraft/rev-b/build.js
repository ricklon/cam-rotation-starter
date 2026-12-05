// The rev B parts in one SolidCraft design, each in its own component, sharing one set of user
// parameters: change half_w, end_x0, wall_x1 or a pod screw position and the mount and the pod follow;
// change the board seat (pb_*) and the cover follows it.
//   node build.js   -> mg90s_rev_b.commands.json
// A parameter both parts declare must have the same expression in both, or this stops.
const { script } = require('./lib');
const parts = [require('./servo_mount'), require('./control_pod'), require('./panel_fit_coupon'), require('./electronics_cover'), require('./shared_parts')];

const P = [], seen = new Map();
for (const part of parts)
  for (const p of part.P) {
    if (!seen.has(p[0])) { seen.set(p[0], p[1]); P.push(p); }
    else if (seen.get(p[0]) !== p[1]) throw new Error(`${p[0]}: ${seen.get(p[0])} in one part, ${p[1]} in ${part.name}`);
  }

const s = script(P);
for (const part of parts) {
  if (part.raw) { part.build(s); continue; }   // makes its own components
  s.cmd('component.create', { name: part.name });
  part.build(s);
  s.cmd('component.activate', { component: 'root' });
}
s.write('mg90s_rev_b.commands.json');
