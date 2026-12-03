// node volcheck.js <dir> : per-feature volumes, SolidCraft (inspect.measure in <dir>/out.json) against Fusion (<dir>/checks.json from convert26.js --check)
const fs = require('fs'), d = process.argv[2];
const checks = JSON.parse(fs.readFileSync(d + "/checks.json")); let res; try { res = JSON.parse(fs.readFileSync(d + "/out.json")); } catch (e) { console.log(d, "no results"); process.exit(); }
let worst = 0, rows = [];
for (const c of checks) {
  const r = res[c.step - 1];
  if (!r) { rows.push(`  ${c.name}: not reached`); continue; }
  for (const [n, fv] of Object.entries(c.vols)) {
    const b = (r.bodies || []).find(x => x.name === n), sv = b ? b.volume_mm3 : null;
    if (sv == null) { rows.push(`  ${c.name} [${n}]: missing`); continue; }
    const dv = sv - fv; worst = Math.max(worst, Math.abs(dv));
    if (Math.abs(dv) > 0.5) rows.push(`  ${c.name} [${n}]: fusion ${fv.toFixed(2)} sc ${sv.toFixed(2)} (${dv > 0 ? '+' : ''}${dv.toFixed(2)})`);
  }
}
console.log(d.padEnd(20), 'features', String(checks.length).padStart(3), ' worst |dV|', worst.toFixed(3).padStart(8), 'mm3');
rows.forEach(r => console.log(r));
