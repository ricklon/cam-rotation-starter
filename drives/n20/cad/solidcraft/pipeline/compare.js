// node compare.js <dir> <part> [<part>...] : writes <dir>/compare.json, a script to run with --in on a saved build.
// It inserts Fusion's STEP of each part (v22/fusion_ref, placed as in Fusion) into a "Fusion reference" component
// and compares each native body with Fusion's: red where only Fusion has material, green where only SolidCraft has.
// SolidCraft 0.54 names an imported body that clashes with a native one "<name> (2)".
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, 'v22', 'fusion_ref').split(path.sep).join('/');
const ref = JSON.parse(fs.readFileSync(R + '/placements.json'));
const [dir, ...parts] = process.argv.slice(2);
const mat = m => { m = m.slice(0, 12); for (const i of [3, 7, 11]) m[i] *= 10; return m; };  // cm -> mm
const cmds = [{ command: 'component.create', params: { name: 'Fusion reference' } }], bodies = [];
for (const p of parts) {
  cmds.push({ command: 'file.insert_step', params: { path: `${R}/${p}.step`, matrix: mat(ref[p].matrix), name: 'Fusion ' + p, names: 'solid' } });
  bodies.push(...ref[p].bodies);
}
cmds.push({ command: 'component.activate', params: { component: 'root' } });
for (const b of bodies) cmds.push({ command: 'inspect.compare', params: { a: `${b} (2)`, b, tolerance: 0.01, color: { only_in_a: '#e03030', only_in_b: '#20a040' } } });
cmds.push({ command: 'browser.visibility', params: { visible: false, items: bodies.map(b => `${b} (2)`) } });
fs.writeFileSync(path.join(dir, 'compare.json'), JSON.stringify({ commands: cmds }, null, 1));
