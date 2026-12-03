// node assemble.js <script.json> <out.json> <design.solidcraft> : the full native build (convert26.js output) plus
// Fusion's STEP of the parts SolidCraft can't build from the history yet, each in its own "(Fusion STEP)" component.
const fs = require('fs'), path = require('path');
const STAND_IN = ['Panel_Fit_Coupon', 'Dowel_Fit_Gauge'];
const R = path.resolve(__dirname, 'v52', 'fusion_ref').split(path.sep).join('/');
const ref = JSON.parse(fs.readFileSync(R + '/placements.json'));
const mat = m => { m = m.slice(0, 12); for (const i of [3, 7, 11]) m[i] *= 10; return m; };
const [inp, out, design] = process.argv.slice(2);
const cmds = JSON.parse(fs.readFileSync(inp)).commands.filter(c => c.command !== 'inspect.measure');
for (const p of STAND_IN) {
  cmds.push({ command: 'component.activate', params: { component: 'root' } });
  cmds.push({ command: 'component.create', params: { name: p + ' (Fusion STEP)' } });
  cmds.push({ command: 'file.insert_step', params: { path: `${R}/${p}.step`, matrix: mat(ref[p].matrix), name: p + ' (Fusion STEP)', names: 'solid' } });
}
cmds.push({ command: 'component.activate', params: { component: 'root' } });
cmds.push({ command: 'file.save', params: { path: path.resolve(design).split(path.sep).join('/') } });
fs.writeFileSync(out, JSON.stringify({ commands: cmds }, null, 1));
