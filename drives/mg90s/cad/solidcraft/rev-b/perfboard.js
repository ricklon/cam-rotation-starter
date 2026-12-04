// MG90S rev B perfboard: the layout as data, a net check, and the hole map.
//   node perfboard.js   -> checks the layout, writes ../../../docs/images/perfboard.svg
// Same board, orientation and hole names as the N20's (drives/n20/docs/perfboard.md): component side,
// row 1 at the top, column A at the left. On the drive row 17 (the USB-C end) is at -X and column A
// toward the box wall. Every part the two drives share sits in the same holes, so the N20's cover fits.
const fs = require('fs');
const path = require('path');

const COL = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 7, G: 8, H: 9, I: 10, J: 11 };
const strip = (h) => `${h.slice(1)} ${COL[h[0]] < 5 ? 'left' : 'right'}`;

// Header pins of the ESP32-C6 Super Mini (U2), the same strips as on the N20.
const PINS = {
  D12: 'GPIO18', D13: 'GPIO19', D14: 'GPIO20', D15: '3V3', D16: 'GND', D17: '5V',
  H11: 'GPIO4', H12: 'GPIO3', H13: 'GPIO2', H14: 'GPIO1', H15: 'GPIO0',
};
// Leads of the parts on the board: hole -> terminal.
const PARTS = {
  A3: 'D1 anode', A2: 'D1 cathode',
  C7: 'C1 +', B4: 'C1 -',
  I7: 'C3 +', I8: 'C3 -',
  J10: 'RV1 pin 1', J11: 'RV1 pin 2', J12: 'RV1 pin 3',
  E5: 'R1 a', H5: 'R1 b',
};
// Wires from off the board: id, colour, hole, terminal at the far end, side they go in from.
const WIRES = [
  ['W1', 'red', 'A7', 'U1 +', 'top'],
  ['W2', 'black', 'A8', 'U1 -', 'top'],
  ['W24', 'orange', 'I5', 'servo orange', 'under'],
  ['W25', 'red', 'E3', 'servo red', 'under'],
  ['W26', 'brown', 'E4', 'servo brown', 'under'],
  ['W6', 'white', 'I14', 'S1 lead A', 'under'],
  ['W11', 'black', 'J8', 'S1 lead B', 'under'],
];
// Underside links, as on the N20 (same holes, lanes and cut lengths): id, colour, from, to.
const LINKS = [
  ['W16', 'red', 'B7', 'C3'], ['W18', 'black', 'B8', 'C4'], ['W4', 'black', 'C8', 'C16'],
  ['W17', 'red', 'B2', 'C17'], ['W5', 'green', 'C12', 'C5'], ['W21', 'yellow', 'A15', 'I10'],
  ['W22', 'red', 'C2', 'H7'], ['W23', 'black', 'A16', 'H8'],
];
// What must end up joined (the connections table in docs/perfboard.md).
const NETS = {
  '+5V': ['U1 +', 'servo red', 'C1 +', 'D1 anode'],
  '+5V, Super Mini side': ['D1 cathode', 'U2 5V', 'C3 +'],
  GND: ['U1 -', 'servo brown', 'C1 -', 'U2 GND', 'C3 -', 'S1 lead B'],
  'SERVO (GPIO18 side)': ['U2 GPIO18', 'R1 a'],
  SERVO_SIG: ['R1 b', 'servo orange'],
  '+3V3': ['U2 3V3', 'RV1 pin 1'],
  'SPEED (GPIO4)': ['U2 GPIO4', 'RV1 pin 2'],
  'KNOB_LO (GPIO3)': ['U2 GPIO3', 'RV1 pin 3'],
  'BTN (GPIO1)': ['U2 GPIO1', 'S1 lead A'],
  'unused GPIO19': ['U2 GPIO19'], 'unused GPIO20': ['U2 GPIO20'],
  'unused GPIO2': ['U2 GPIO2'], 'unused GPIO0': ['U2 GPIO0'],
};

// ---- check ----
const errors = [];
const used = new Map();
const use = (h, what) => {
  if (!/^[A-J]([1-9]|1[0-7])$/.test(h)) errors.push(`${what}: no hole ${h}`);
  if (used.has(h)) errors.push(`${h}: ${used.get(h)} and ${what}`);
  used.set(h, what);
};
const terms = [];   // [terminal, hole]
for (const [h, n] of Object.entries(PINS)) { use(h, `U2 ${n}`); terms.push([`U2 ${n}`, h]); }
for (const [h, n] of Object.entries(PARTS)) { use(h, n); terms.push([n, h]); }
for (const [id, , h, far] of WIRES) { use(h, id); terms.push([far, h]); }
for (const [id, , a, b] of LINKS) { use(a, id); use(b, id); }

// Top-side keep-outs: the corner holes (M2 screws and supports), U1's footprint (A-C, rows 9-17,
// reached from underneath only) and the Super Mini's (D-H, rows 8-17: its own pins only).
const row = (h) => +h.slice(1), col = (h) => h[0];
const topSide = [...Object.keys(PARTS), ...WIRES.map((w) => w[2])];
for (const h of ['A1', 'J1', 'A17', 'J17']) if (used.has(h)) errors.push(`${h} is a corner hole: keep it empty`);
for (const h of topSide) {
  if ('ABC'.includes(col(h)) && row(h) >= 9) errors.push(`${h} (${used.get(h)}) is under U1`);
  if ('DEFGH'.includes(col(h)) && row(h) >= 8) errors.push(`${h} (${used.get(h)}) is under the Super Mini`);
}

// Strips joined by links -> nets.
const parent = {};
const find = (s) => (parent[s] === undefined || parent[s] === s ? (parent[s] = s) : (parent[s] = find(parent[s])));
for (const [, , a, b] of LINKS) parent[find(strip(a))] = find(strip(b));
const netOf = {};
for (const [t, h] of terms) netOf[t] = find(strip(h));
for (const [name, ts] of Object.entries(NETS)) {
  for (const t of ts) if (!(t in netOf)) errors.push(`${name}: ${t} is not on the board`);
  if (new Set(ts.map((t) => netOf[t])).size > 1) errors.push(`${name} is split: ${ts.map((t) => `${t}@${netOf[t]}`).join(', ')}`);
}
const names = Object.keys(NETS);
for (let i = 0; i < names.length; i++)
  for (let j = i + 1; j < names.length; j++)
    if (netOf[NETS[names[i]][0]] === netOf[NETS[names[j]][0]]) errors.push(`${names[i]} and ${names[j]} are shorted`);
const listed = new Set(Object.values(NETS).flat());
for (const [t] of terms) if (!listed.has(t)) errors.push(`${t} is on the board but in no net`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`net check: ${terms.length} terminals, ${LINKS.length} links, ${names.length} nets, no shorts`);

// ---- hole map ----
const S = 13, CX = 577.65, CY = 400.2, P = 2.54 * S;
const X = (h) => CX + (COL[h[0]] - 5.5) * P, Y = (h) => CY + (row(h) - 9) * P;
const ink = { red: '#c23b2a', black: '#2f3a3d', orange: '#e07a1c', brown: '#7a4a2a', white: '#ffffff', green: '#2e8b45', yellow: '#e0b81a', blue: '#3a6fd8' };
const o = [];
const f = (n) => +n.toFixed(2);
const text = (cls, x, y, s, extra = '') => o.push(`<text class="${cls}" x="${f(x)}" y="${f(y)}"${extra}>${s}</text>`);

o.push('<rect width="1180" height="800" fill="#ffffff"/>');
text('h', 24, 36, 'MG90S drive perfboard (ElectroCookie 1/4 size): component side, rev B');
o.push(`<rect x="330" y="70" width="${38.1 * S}" height="${50.8 * S}" rx="26" fill="#1d4f8f"/>`);
for (let r = 1; r <= 17; r++)
  for (const [a, b] of [['A', 'E'], ['F', 'J']]) {
    const x0 = X(`${a}${r}`) - 11.7, x1 = X(`${b}${r}`) + 11.7;
    o.push(`<rect x="${f(x0)}" y="${f(Y(`A${r}`) - 11.7)}" width="${f(x1 - x0)}" height="23.4" rx="11.7" fill="#2f66a8"/>`);
  }
for (const r of [1, 17]) o.push(`<circle cx="${CX}" cy="${f(Y(`A${r}`))}" r="20.8" fill="#ffffff" stroke="#9fb3c8"/>`);
for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]])
  o.push(`<circle cx="${f(CX + dx * 15.9 * S)}" cy="${f(CY + dy * 22.25 * S)}" r="14.3" fill="#ffffff" stroke="#9fb3c8"/>`);
for (const c of Object.keys(COL)) text('lbl', X(`${c}1`), 94.7, c, ' text-anchor="middle"');
for (let r = 1; r <= 17; r++) text('lbl', 346, Y(`A${r}`) + 4, r, ' text-anchor="middle"');
for (const h of [...used.keys()].filter((h) => !(h in PINS)))
  o.push(`<circle cx="${f(X(h))}" cy="${f(Y(h))}" r="5" fill="#dfe8f5"/>`);

// U1 and the Super Mini, outlined
const box = (x0, y0, x1, y1, label, sub) => {
  o.push(`<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" rx="6" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-width="2" stroke-dasharray="7 5"/>`);
  text('lbl', (x0 + x1) / 2, (y0 + y1) / 2 - 4, label, ' text-anchor="middle" style="font-size:14px;font-weight:600"');
  if (sub) text('lbl', (x0 + x1) / 2, (y0 + y1) / 2 + 14, sub, ' text-anchor="middle"');
};
box(X('A9') - 15, Y('A9') - 14, X('C9') + 15, Y('A17') + 34, 'U1', 'PD board');
box(X('D8') - 20, Y('D8') - 18, X('H8') + 20, Y('D17') + 26, 'U2', 'Super Mini');
text('ts', X('C17'), Y('A17') + 52, 'both USB-C ports this end', ' text-anchor="middle" style="fill:#dfe8f5"');
for (const [h, n] of Object.entries(PINS)) {
  o.push(`<rect x="${f(X(h) - 7)}" y="${f(Y(h) - 7)}" width="14" height="14" fill="#111"/>`);
  const left = COL[h[0]] < 5;
  text('lbl', X(h) + (left ? 12 : -12), Y(h) + 4, n, ` text-anchor="${left ? 'start' : 'end'}" style="font-size:11px"`);
}

// underside links, in their colours, dashed
// lane offsets from the From hole's column, in pitches, so no two links share a lane
const lane = { W16: 0.3, W18: 0.6, W4: 0.4, W17: -0.5, W5: 0.75, W21: 0.7, W22: 0.5, W23: 0.25 };
for (const [id, c, a, b] of LINKS) {
  const ax = X(a), ay = Y(a), bx = X(b), by = Y(b);
  // along the lane beside the From hole's column, then across the row to the To hole
  const lx = ax + lane[id] * P;
  const pts = [[ax, ay], [lx, ay], [lx, by], [bx, by]];
  const s = pts.map(([x, y]) => `${f(x)},${f(y)}`).join(' ');
  o.push(`<polyline points="${s}" fill="none" stroke="${c === 'white' ? '#888' : ink[c]}" stroke-width="3.5" stroke-dasharray="8 4" stroke-linecap="round" stroke-linejoin="round"/>`);
  text('t', lx + 3, (ay + by) / 2 + 4, id, ' style="font-size:10px;fill:#ffffff"');
}

// parts
const lead = (x1, y1, x2, y2) => o.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#c9cfd4" stroke-width="2.5"/>`);
// D1 standing on A3, cathode lead over to A2
lead(X('A3'), Y('A3'), X('A2'), Y('A2'));
o.push(`<circle cx="${f(X('A3'))}" cy="${f(Y('A3'))}" r="11" fill="#2b2b2b" stroke="#c9cfd4" stroke-width="2"/>`);
text('lbl', X('A3') + 16, Y('A3') - 8, 'D1', ' style="font-weight:600"');
// C1 can over A-C rows 4-7, leads out to C7 and B4
const c1x = X('B4'), c1y = (Y('A4') + Y('A7')) / 2;
lead(c1x, c1y, X('C7'), Y('C7')); lead(c1x, c1y, X('B4'), Y('B4'));
o.push(`<circle cx="${f(c1x)}" cy="${f(c1y)}" r="${4 * S}" fill="#2a3a5a" fill-opacity="0.55" stroke="#ffffff" stroke-width="2"/>`);
text('lbl', c1x, c1y + 5, 'C1', ' text-anchor="middle" style="font-weight:600"');
// C3 can over I7/I8, its centre about 3 mm toward the J edge
const c3x = X('I7') + 3 * S, c3y = (Y('I7') + Y('I8')) / 2;
lead(c3x, c3y, X('I7'), Y('I7')); lead(c3x, c3y, X('I8'), Y('I8'));
o.push(`<circle cx="${f(c3x)}" cy="${f(c3y)}" r="${4 * S}" fill="#2a3a5a" fill-opacity="0.55" stroke="#ffffff" stroke-width="2"/>`);
text('lbl', c3x, c3y + 5, 'C3', ' text-anchor="middle" style="font-weight:600"');
// RV1 at the J edge, shaft off the right-hand edge
o.push(`<rect x="${f(X('J10') - 8)}" y="${f(Y('J10') - 14)}" width="22" height="${f(2 * P + 28)}" rx="3" fill="#3d3d3d" stroke="#c9cfd4" stroke-width="2"/>`);
o.push(`<rect x="${f(X('J11') + 14)}" y="${f(Y('J11') - 9)}" width="${f(330 + 38.1 * S - X('J11') - 14 + 30)}" height="18" fill="#b8bec4" stroke="#6b7378"/>`);
text('lbl', X('J10') - 14, Y('J10') - 18, 'RV1', ' style="font-weight:600"');
// R1 lying flat from E5 across the channel to H5
lead(X('E5'), Y('E5'), X('H5'), Y('H5'));
o.push(`<rect x="${f((X('E5') + X('H5')) / 2 - 40)}" y="${f(Y('E5') - 10)}" width="80" height="20" rx="9" fill="#d9c49a" stroke="#6b5a34" stroke-width="1.5"/>`);
text('t', (X('E5') + X('H5')) / 2, Y('E5') + 5, 'R1 330Ω', ' text-anchor="middle" style="font-size:11px"');
for (const h of Object.keys(PARTS)) o.push(`<circle cx="${f(X(h))}" cy="${f(Y(h))}" r="4" fill="#c9cfd4"/>`);

// wires from off the board: rings at their holes, labels at the right
let ly = 120;
for (const [id, c, h, far, side] of WIRES) {
  o.push(`<circle cx="${f(X(h))}" cy="${f(Y(h))}" r="9" fill="none" stroke="${c === 'white' ? '#9aa4a8' : ink[c]}" stroke-width="3"/>`);
  text('t', X(h) + 11, Y(h) - 9, id, ` style="font-size:11px;font-weight:600;fill:#ffffff"`);
  text('tb', 868, ly, `${id} ${far} → ${h}`, ` style="fill:${c === 'white' ? '#5d6b6e' : ink[c]}"`);
  text('ts', 868, ly + 17, side === 'under' ? 'in from the underside' : 'from U1\'s pad, on top');
  ly += 44;
}

// key and title block
text('h', 24, 430, 'Key', ' style="font-size:15px"');
const key = [
  ['<rect x="0" y="-9" width="14" height="14" fill="#111"/>', 'header pin (fit only these)'],
  ['<line x1="0" y1="-2" x2="26" y2="-2" stroke="#d07a1c" stroke-width="3.5" stroke-dasharray="8 4"/>', 'link on the underside, in its colour'],
  ['<circle cx="7" cy="-2" r="8" fill="none" stroke="#c23b2a" stroke-width="3"/>', 'off-board wire'],
  ['<rect x="0" y="-8" width="26" height="12" rx="6" fill="#2f66a8"/>', 'strip of five joined holes'],
];
key.forEach(([g, s], i) => o.push(`<g transform="translate(24,${460 + i * 26})">${g}<text class="ts" x="36" y="3">${s}</text></g>`));
text('ts', 24, 580, 'Row 17 points to -X on the drive,');
text('ts', 24, 598, 'column A toward the box wall.');
text('ts', 24, 622, 'Mounts on three M2 corner holes');
text('ts', 24, 640, '(not A17, under U1).');
o.push('<rect x="900" y="700" width="256" height="76" fill="#fff" stroke="#d5dddc" stroke-width="1.5"/>');
text('ts', 912, 722, 'Cam Rotation MG90S · perfboard');
text('ts', 912, 744, 'ElectroCookie 38.1 × 50.8 mm');
text('tb', 912, 766, 'REV B · 2026-12-04');

const aria = 'Perfboard hole map for the MG90S drive, component side, row 1 at the top, column A at the left. '
  + 'The ESP32-C6 Super Mini U2 straddles the centre channel in rows 8 to 17, USB-C past row 17, with header pins at '
  + Object.entries(PINS).map(([h, n]) => `${h} ${n}`).join(', ') + '. '
  + 'The PD trigger board U1 lies over columns A to C, rows 9 to 17, its USB-C port also past row 17, with W1 from its plus pad to A7 and W2 from its minus pad to A8. '
  + 'D1 stands at A3 with its cathode lead in A2. C1 stands over columns A to C, rows 4 to 7, with its leads to C7 (plus) and B4 (minus). '
  + 'C3 stands over I7 (plus) and I8 (minus). The speed pot RV1 stands on its pins at J10, J11 and J12, its shaft pointing off the right-hand edge. '
  + 'R1, 330 ohms, lies flat across the channel from E5 to H5. '
  + 'Underside links: ' + LINKS.map(([id, , a, b]) => `${id} ${a} to ${b}`).join(', ') + '. '
  + 'Wires in from the underside: ' + WIRES.filter((w) => w[4] === 'under').map(([id, , h, far]) => `${id} (${far}) into ${h}`).join(', ') + '.';
const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1180 800" role="img" aria-label="${aria}">
<style>
.t{font-family:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;fill:#1c2729}
.tb{font-family:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;font-weight:600;fill:#1c2729}
.ts{font-family:"IBM Plex Sans",ui-sans-serif,system-ui,sans-serif;font-size:13px;fill:#5d6b6e}
.h{font-family:"IBM Plex Sans",ui-sans-serif,system-ui,sans-serif;font-size:18px;font-weight:600;fill:#1c2729}
.lbl{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:12px;fill:#dfe8f5}
</style>
${o.join('\n')}
</svg>
`;
const out = path.join(__dirname, '..', '..', '..', 'docs', 'images', 'perfboard.svg');
fs.writeFileSync(out, svg);
console.log(`wrote ${path.relative(process.cwd(), out)}`);
