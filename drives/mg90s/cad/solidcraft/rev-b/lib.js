// Helpers shared by the rev B part generators: each builds a SolidCraft command script from
// user parameters, with every size and position an expression so the part follows them.
const fs = require('fs');
const path = require('path');

function script(params) {
  const C = [];
  const cmd = (command, p) => C.push({ command, params: p });
  for (const [name, expression, comment] of params) cmd('parameters.add', { name, expression, comment });
  // An axis-aligned box from its x, y and z ranges (each end an expression).
  const box = (name, op, [x0, x1], [y0, y1], [z0, z1], extra = {}) =>
    cmd('solid.box', {
      name, operation: op,
      length: `(${x1}) - (${x0})`, width: `(${y1}) - (${y0})`, height: `(${z1}) - (${z0})`,
      center: [`((${x0}) + (${x1}))/2`, `((${y0}) + (${y1}))/2`, `((${z0}) + (${z1}))/2`],
      ...extra,
    });
  const cyl = (name, op, d, h, base, axis = 'Z', extra = {}) =>
    cmd('solid.cylinder', { name, operation: op, diameter: d, height: h, base, axis, ...extra });
  const write = (file) => {
    const out = path.join(__dirname, file);
    fs.writeFileSync(out, JSON.stringify({ commands: C }, null, 1) + '\n');
    console.log(`wrote ${file}: ${params.length} parameters, ${C.length - params.length} feature steps`);
  };
  return { cmd, box, cyl, write };
}

module.exports = { script };
