/* De Mistvallei: meetkunde. Zelfde vorm als reken.js. Alle tekeningen worden berekend, zodat het goede antwoord altijd klopt.
   Een vraag met keuzeSvg heeft de letters A t/m D als keuzes en bij elke letter een tekening. */
(function () {
'use strict';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const K = l => l[Math.floor(Math.random() * l.length)];
const schud = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const INKT = '#4d2c14';
const S = (w, h, inner, label) => `<svg class="tekening" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${label || ''}" style="max-width:100%;height:auto">${inner}</svg>`;
const LET = ['A', 'B', 'C', 'D'];
// maakt van een goed plaatje en foute plaatjes een vraag met letters
function plaatKeuze(goed, fout, teken) {
  const alle = schud([{ g: 1, x: goed }, ...fout.slice(0, 3).map(x => ({ x }))]);
  return { keuzes: LET.slice(0, alle.length), keuzeSvg: alle.map(a => teken(a.x)), ant: LET[alle.findIndex(a => a.g)] };
}
const keuze = (goed, fout) => ({ keuzes: schud([goed, ...[...new Set(fout)].filter(x => x !== goed).slice(0, 3)]), ant: goed });

/* ---------- figuren van hokjes: lijst [x, y] ---------- */
const norm = c => { const mx = Math.min(...c.map(p => p[0])), my = Math.min(...c.map(p => p[1])); return c.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]); };
const id = c => norm(c).join(';');
const draai = c => norm(c.map(([x, y]) => [-y, x]));
const spiegel = c => norm(c.map(([x, y]) => [-x, y]));
const draaiN = (c, n) => { let r = norm(c); for (let i = 0; i < n; i++) r = draai(r); return r; };
const standen = (c, ookSpiegel) => { const m = new Map(); [c, ...(ookSpiegel ? [spiegel(c)] : [])].forEach(v => { for (let i = 0; i < 4; i++) { const d = draaiN(v, i); m.set(id(d), d); } }); return [...m.values()]; };
const vorm = c => standen(c, true).map(id).sort()[0]; // gelijk voor alle draaiingen en spiegelingen
function groei(n) { // willekeurig samenhangend figuur van n hokjes
  const c = [[0, 0]], s = new Set(['0,0']);
  while (c.length < n) { const [x, y] = K(c), [a, b] = K([[1, 0], [-1, 0], [0, 1], [0, -1]]), k = (x + a) + ',' + (y + b); if (!s.has(k)) { s.add(k); c.push([x + a, y + b]); } }
  return norm(c);
}
const maat = c => [Math.max(...c.map(p => p[0])) + 1, Math.max(...c.map(p => p[1])) + 1];
function figuur(c, o = {}) { // kleur per hokje of één kleur
  const z = o.z || 20, [b, h] = o.maat || maat(c), kl = o.kleur || '#9ccc65', s = new Set(c.map(p => p[0] + ',' + p[1])), r = 3;
  let t = '';
  if (o.rooster) for (let x = 0; x < b; x++) for (let y = 0; y < h; y++) t += `<rect x="${x * z + r}" y="${y * z + r}" width="${z}" height="${z}" fill="#fff" stroke="#d9c9a5" stroke-width="1"/>`;
  c.forEach(([x, y]) => { t += `<rect x="${x * z + r}" y="${y * z + r}" width="${z}" height="${z}" fill="${kl}" stroke="${o.naden === false ? kl : INKT}" stroke-width="${o.naden === false ? 1 : .8}" ${o.naden === false ? '' : 'stroke-opacity=".45"'}/>`; });
  c.forEach(([x, y]) => { const X = x * z + r, Y = y * z + r; [[0, -1, X, Y, X + z, Y], [0, 1, X, Y + z, X + z, Y + z], [-1, 0, X, Y, X, Y + z], [1, 0, X + z, Y, X + z, Y + z]].forEach(([a, bb, x1, y1, x2, y2]) => { if (!s.has((x + a) + ',' + (y + bb))) t += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INKT}" stroke-width="3" stroke-linecap="round"/>`; }); });
  return { b: b * z + 2 * r, h: h * z + 2 * r, t };
}
const los = (c, o, label = 'figuur') => { const f = figuur(c, o); return S(f.b, f.h, f.t, label); };

/* ---------- blokkenbouwsel: H[y][x] = hoogte, y = 0 achteraan ---------- */
function bouwselSvg(H) {
  const n = H.length, m = H[0].length, dx = 26, dy = 13, hz = 27, top = Math.max(...H.flat());
  const ox = n * dx + 6, oy = top * hz + 8; let t = '';
  const P = l => l.map(p => p.map(v => Math.round(v * 10) / 10).join(',')).join(' ');
  for (let y = 0; y < n; y++) for (let x = 0; x < m; x++) for (let k = 0; k < H[y][x]; k++) {
    const X = ox + (x - y) * dx, Y = oy + (x + y) * dy - k * hz, st = `stroke="${INKT}" stroke-width="2" stroke-linejoin="round"`;
    t += `<polygon points="${P([[X - dx, Y + dy], [X, Y + 2 * dy], [X, Y + 2 * dy - hz], [X - dx, Y + dy - hz]])}" fill="#f2b04a" ${st}/>`
      + `<polygon points="${P([[X + dx, Y + dy], [X, Y + 2 * dy], [X, Y + 2 * dy - hz], [X + dx, Y + dy - hz]])}" fill="#d98a2b" ${st}/>`
      + `<polygon points="${P([[X, Y - hz], [X + dx, Y + dy - hz], [X, Y + 2 * dy - hz], [X - dx, Y + dy - hz]])}" fill="#ffd98a" ${st}/>`;
  }
  // pijl aan de voorkant (linksvoor)
  const ax = ox + (m / 2 - n) * dx - 12, ay = oy + (m / 2 + n) * dy + 14, W = (n + m) * dx + 12, HH = oy + (n + m) * dy + 34;
  t += `<line x1="${ax - 14}" y1="${ay + 12}" x2="${ax}" y2="${ay + 1}" stroke="#2f7d32" stroke-width="4"/><polygon points="${ax + 7},${ay - 5} ${ax + 3},${ay + 7} ${ax - 5},${ay - 3}" fill="#2f7d32"/><text x="${ax - 12}" y="${ay + 26}" font-size="14" font-weight="700" fill="#2f7d32" text-anchor="middle">voorkant</text>`;
  return `<svg class="tekening" viewBox="-34 0 ${W + 40} ${HH}" width="${W + 40}" role="img" aria-label="blokkenbouwsel" style="max-width:100%;height:auto">${t}</svg>`;
}
// trap: naar voren en naar rechts nooit hoger, dan zie je elke toren
function bouw(n, m, max) {
  for (let q = 0; q < 200; q++) {
    const H = []; for (let y = 0; y < n; y++) { H.push([]); for (let x = 0; x < m; x++) { const g = Math.min(y ? H[y - 1][x] : max, x ? H[y][x - 1] : max); H[y].push(y || x ? Math.max(0, g - K([0, 0, 1, 1, 2])) : max); } }
    if (H[n - 1].some(v => v) && H.every(r => r[0]) && H[0][m - 1] && new Set(H.flat()).size > 1) return H;
  }
  return Array.from({ length: n }, (_, y) => Array.from({ length: m }, (_, x) => Math.max(1, max - x - y)));
}
const som = H => H.flat().reduce((a, b) => a + b, 0);
function planSvg(H) {
  const z = 32, n = H.length, m = H[0].length; let t = '';
  H.forEach((r, y) => r.forEach((v, x) => { t += `<rect x="${x * z + 2}" y="${y * z + 2}" width="${z}" height="${z}" fill="${v ? '#fff3d6' : '#fff'}" stroke="${INKT}" stroke-width="2"/><text x="${x * z + 2 + z / 2}" y="${y * z + 8 + z / 2}" text-anchor="middle" font-size="18" font-weight="700" fill="${INKT}">${v}</text>`; }));
  t += `<text x="${m * z / 2 + 2}" y="${n * z + 19}" text-anchor="middle" font-size="12" font-weight="700" fill="#2f7d32">voorkant</text>`;
  return S(Math.max(m * z + 4, 64), n * z + 24, t, 'plattegrond met hoogtes');
}
const vooraanzicht = H => H[0].map((_, x) => Math.max(...H.map(r => r[x])));
const zijaanzicht = H => H.map(r => Math.max(...r)).reverse(); // vanaf rechts gezien: voorkant links
const silhouet = k => { const top = Math.max(...k), c = []; k.forEach((h, x) => { for (let i = 0; i < h; i++) c.push([x, top - 1 - i]); }); return c; };
function variaties(lijst, max) { const uit = new Map(); const n = lijst.length; for (let q = 0; q < 80; q++) { const l = lijst.slice(), i = R(0, n - 1); l[i] = Math.max(1, Math.min(max, l[i] + K([-1, 1]))); if (q % 3 === 0) l.reverse(); if (l.join() !== lijst.join()) uit.set(l.join(), l); } return schud([...uit.values()]); }

/* ---------- spiegelen ---------- */
function spiegelVraag(niv) {
  const hor = niv >= 1 && Math.random() < .4, schuin = niv >= 4 && Math.random() < .5; // hor = liggende spiegellijn
  let c, goed, fout;
  for (let q = 0; q < 300; q++) {
    c = groei([4, 5, 6, 6, 7, 7][niv]); const [b, h] = maat(c); if (b > 4 || h > 4) continue;
    goed = schuin ? norm(c.map(([x, y]) => [y, x])) : hor ? norm(c.map(([x, y]) => [x, -y])) : spiegel(c);
    const m = new Map(); standen(c, true).forEach(v => { if (id(v) !== id(goed)) m.set(id(v), v); });
    if (id(goed) === id(c) || m.size < 3) continue;
    const eigen = m.get(id(c)); m.delete(id(c)); fout = [eigen, ...schud([...m.values()]).slice(0, 2)]; break;
  }
  const z = 24, [b, h] = maat(c), f = figuur(c, { z, kleur: '#7cb7e8' });
  const lijn = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c62828" stroke-width="4" stroke-dasharray="9 6"/>`;
  let svg;
  if (schuin) { const x0 = f.h + 14, W = x0 + f.b + 4, T = Math.min(W - 6, f.h + 50); svg = S(W, T + 6, `<g transform="translate(${x0},4)">${f.t}</g>${lijn(6, 6, T, T)}`, 'figuur met schuine spiegellijn'); }
  else if (hor) svg = S(f.b + 40, f.h + 34, `<g transform="translate(20,2)">${f.t}</g>${lijn(4, f.h + 16, f.b + 36, f.h + 16)}`, 'figuur met spiegellijn eronder');
  else svg = S(f.b + 34, f.h + 12, `<g transform="translate(2,6)">${f.t}</g>${lijn(f.b + 18, 3, f.b + 18, f.h + 9)}`, 'figuur met spiegellijn ernaast');
  return { soort: 'spiegel', tekst: 'De rode lijn is een spiegel. Welk spiegelbeeld hoort bij de figuur?', svg, ...plaatKeuze(goed, fout, x => los(x, { kleur: '#7cb7e8', z: 20 })),
    uitleg: schuin ? 'Stel je voor dat je het papier vouwt op de rode lijn. Wat bovenaan staat, komt dan links te staan. Elk hokje ligt even ver van de lijn.' : hor ? 'Vouw in gedachten op de rode lijn. Boven en onder wisselen om. Links blijft links en rechts blijft rechts.' : 'Vouw in gedachten op de rode lijn. Links en rechts wisselen om. Boven blijft boven en onder blijft onder.' };
}

/* ---------- symmetrie: hoeveel spiegellijnen ---------- */
const punten = (n, r, d = -90) => Array.from({ length: n }, (_, i) => { const a = (d + 360 * i / n) * Math.PI / 180; return [60 + r * Math.cos(a), 60 + r * Math.sin(a)]; });
const AS = [
  ['vierkant', 4, [[18, 18], [102, 18], [102, 102], [18, 102]]], ['rechthoek', 2, [[8, 32], [112, 32], [112, 88], [8, 88]]],
  ['driehoek met drie gelijke zijden', 3, punten(3, 56)], ['hartvorm', 1, null, 'M60 104 C8 66 10 22 38 20 C52 20 58 32 60 38 C62 32 68 20 82 20 C110 22 112 66 60 104Z'],
  ['regelmatige zeshoek', 6, punten(6, 52)], ['regelmatige vijfhoek', 5, punten(5, 54)], ['ruit', 2, [[60, 8], [96, 60], [60, 112], [24, 60]]],
  ['pijl', 1, [[10, 45], [62, 45], [62, 20], [110, 60], [62, 100], [62, 75], [10, 75]]], ['parallellogram', 0, [[34, 30], [114, 30], [86, 90], [6, 90]]],
  ['kruis', 4, [[42, 8], [78, 8], [78, 42], [112, 42], [112, 78], [78, 78], [78, 112], [42, 112], [42, 78], [8, 78], [8, 42], [42, 42]]],
];
function symmetrieVraag(niv) {
  const a = K(niv <= 1 ? AS.filter(x => ['vierkant', 'rechthoek', 'hartvorm', 'pijl', 'ruit'].includes(x[0])) : niv <= 3 ? AS.filter(x => x[1] <= 4) : AS);
  const st = `fill="#ffd98a" stroke="${INKT}" stroke-width="3" stroke-linejoin="round"`;
  return { soort: 'symmetrie', tekst: 'Hoeveel spiegellijnen heeft deze figuur? Op een spiegellijn kun je hem precies dubbelvouwen.', svg: S(120, 120, a[2] ? `<polygon points="${a[2].map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" ${st}/>` : `<path d="${a[3]}" ${st}/>`, 'figuur'), ant: a[1],
    uitleg: a[1] === 0 ? 'Hoe je dit parallellogram ook dubbelvouwt, de helften passen nooit precies op elkaar. Het heeft dus 0 spiegellijnen.' : `Dit is een ${a[0]}. ${{ rechthoek: 'Je kunt hem staand en liggend dubbelvouwen. Schuin past het niet precies.', vierkant: 'Je kunt hem staand, liggend en op twee manieren schuin dubbelvouwen.', ruit: 'De lijnen lopen van punt naar punt.', kruis: 'Je kunt hem staand, liggend en op twee manieren schuin dubbelvouwen.' }[a[0]] || (a[1] === 1 ? 'Alleen op de lijn door het midden passen de helften op elkaar.' : 'Elke lijn loopt vanaf een punt door het midden naar de overkant.')} Dat ${a[1] === 1 ? 'is 1 spiegellijn' : `zijn ${a[1]} spiegellijnen`}.` };
}

/* ---------- twee stukken: welke figuur kun je maken ---------- */
function samen(A, B) { // alle figuren die je met A en B kunt leggen
  const uit = new Map();
  standen(B, true).forEach(b => { const [bw, bh] = maat(b), [aw, ah] = maat(A), s = new Set(A.map(String));
    for (let dx = -bw; dx <= aw; dx++) for (let dy = -bh; dy <= ah; dy++) {
      const v = b.map(([x, y]) => [x + dx, y + dy]); if (v.some(p => s.has(String(p)))) continue;
      if (!v.some(([x, y]) => s.has(`${x + 1},${y}`) || s.has(`${x - 1},${y}`) || s.has(`${x},${y + 1}`) || s.has(`${x},${y - 1}`))) continue;
      const t = norm([...A, ...v]); uit.set(vorm(t), t);
    } });
  return uit;
}
function puzzelVraag(niv) {
  const [na, nb] = [[3, 3], [3, 4], [4, 4], [4, 4], [4, 5], [5, 5]][niv];
  for (let q = 0; q < 200; q++) {
    const A = groei(na), B = groei(nb); if ([A, B].some(c => Math.max(...maat(c)) > 3)) continue;
    const mog = samen(A, B), klein = [...mog.values()].filter(c => { const [b, h] = maat(c); return b * h <= na + nb + (niv < 2 ? 2 : 3) && Math.max(b, h) <= 5; });
    if (!klein.length) continue;
    const goed = K(klein), fout = new Map();
    for (let i = 0; i < 500 && fout.size < 3; i++) { const f = groei(na + nb), [b, h] = maat(f), v = vorm(f); if (!mog.has(v) && !fout.has(v) && Math.max(b, h) <= 5 && b * h <= na + nb + 4) fout.set(v, f); }
    if (fout.size < 3) continue;
    const a = figuur(A, { z: 24, kleur: '#7cb7e8' }), b = figuur(B, { z: 24, kleur: '#f5a05a' }), h = Math.max(a.h, b.h);
    // de oplossing in twee kleuren, voor de uitleg
    let op = '';
    for (const p of standen(A, true)) { const [gw, gh] = maat(goed), G = new Set(goed.map(String)); for (let dx = 0; dx < gw && !op; dx++) for (let dy = 0; dy < gh && !op; dy++) { const v = p.map(([x, y]) => [x + dx, y + dy]); if (!v.every(c => G.has(String(c)))) continue; const S2 = new Set(v.map(String)), rest = goed.filter(c => !S2.has(String(c))); if (vorm(rest) === vorm(B)) { const f1 = figuur(v, { z: 20, kleur: '#7cb7e8', maat: [gw, gh] }), f2 = figuur(rest, { z: 20, kleur: '#f5a05a', maat: [gw, gh] }); op = S(f1.b, f1.h, f1.t + f2.t, 'oplossing'); } } if (op) break; }
    return { soort: 'puzzel', tekst: 'Welke figuur kun je maken met deze twee stukken? Je mag de stukken draaien en omkeren.', svg: S(a.b + b.b + 30, h, `<g transform="translate(0,${(h - a.h) / 2})">${a.t}</g><g transform="translate(${a.b + 30},${(h - b.h) / 2})">${b.t}</g>`, 'twee puzzelstukken'),
      ...plaatKeuze(goed, [...fout.values()], x => los(x, { kleur: '#c9b6e4', z: 18, naden: niv < 3 })), uitleg: `Zoek eerst een plek voor het blauwe stuk. Kijk dan of het oranje stuk precies in de rest past. Zo leg je ze:<br>${op}` };
  }
  return spiegelVraag(niv);
}

/* ---------- plattegrond ---------- */
const DING = [['de molen', 'molen'], ['de hooischuur', 'hooischuur'], ['het kippenhok', 'kippenhok'], ['de silo', 'silo'], ['de marktkraam', 'marktkraam'], ['de brievenbus', 'brievenbus'], ['de tractor', 'tractor'], ['de koeienstal', 'koeienstal']];
function kaart(n, dingen, o = {}) {
  const z = 44, r = 26; let t = '';
  for (let x = 0; x < n; x++) { t += `<text x="${r + x * z + z / 2}" y="${n * z + 20}" text-anchor="middle" font-size="16" font-weight="700" fill="${INKT}">${'ABCDEF'[x]}</text>`; for (let y = 0; y < n; y++) t += `<rect x="${r + x * z}" y="${2 + y * z}" width="${z}" height="${z}" fill="${(x + y) % 2 ? '#dff0c8' : '#eef8e0'}" stroke="#8a6b45" stroke-width="1.5"/>`; }
  for (let y = 0; y < n; y++) t += `<text x="13" y="${2 + (n - 1 - y) * z + z / 2 + 6}" text-anchor="middle" font-size="16" font-weight="700" fill="${INKT}">${y + 1}</text>`;
  dingen.forEach(d => { t += `<image href="assets/${d.i}.webp" x="${r + d.x * z + 2}" y="${2 + (n - 1 - d.y) * z + 2}" width="${z - 4}" height="${z - 4}"/>`; });
  let w = r + n * z + 4;
  if (o.roos) { const cx = w + 40, cy = 62; t += `<circle cx="${cx}" cy="${cy}" r="20" fill="#fff3d6" stroke="${INKT}" stroke-width="2"/><polygon points="${cx},${cy - 17} ${cx + 6},${cy} ${cx},${cy + 17} ${cx - 6},${cy}" fill="#c62828"/>` + [['N', 0, -26], ['O', 30, 5], ['Z', 0, 38], ['W', -30, 5]].map(([l, a, b]) => `<text x="${cx + a}" y="${cy + b}" text-anchor="middle" font-size="15" font-weight="700" fill="${INKT}">${l}</text>`).join(''); w += 82; }
  return S(w, n * z + 26, t, 'plattegrond van de boerderij');
}
const vak = (x, y) => 'ABCDEF'[x] + (y + 1);
function kaartVraag(niv) {
  const n = niv < 2 ? 4 : 5, plek = schud(Array.from({ length: n * n }, (_, i) => [i % n, Math.floor(i / n)])), huis = x => /hok|schuur|stal/.test(x[0]), d = schud([...DING.filter(x => !huis(x)), K(DING.filter(huis))]).slice(0, 5).map(([naam, i], k) => ({ naam, i, x: plek[k][0], y: plek[k][1] }));
  const a = d[0], uit = 'Kijk eerst naar de letter onder de kaart. Ga dan omhoog en kijk naar het cijfer links.';
  if (niv === 0 || (niv === 1 && Math.random() < .5)) {
    if (Math.random() < .5) return { soort: 'kaart', tekst: `In welk vak staat ${a.naam}?`, svg: kaart(n, d), ...keuze(vak(a.x, a.y), schud([vak(a.y, a.x), vak((a.x + 1) % n, a.y), vak(a.x, (a.y + 1) % n), vak((a.x + 2) % n, a.y), vak(a.x, (a.y + 2) % n), vak((a.x + 1) % n, (a.y + 1) % n), vak((a.x + 2) % n, (a.y + 1) % n)])), uitleg: `${uit} Het is vak ${vak(a.x, a.y)}.` };
    return { soort: 'kaart', tekst: `Wat vind je in vak ${vak(a.x, a.y)}?`, svg: kaart(n, d), ...keuze(a.naam, d.slice(1).map(x => x.naam)), uitleg: `${uit} In vak ${vak(a.x, a.y)} zie je ${a.naam}.` };
  }
  const RI = { noorden: [0, 1], oosten: [1, 0], zuiden: [0, -1], westen: [-1, 0] };
  if (niv >= 4 && Math.random() < .5) { // tussenrichting
    const T = { noordoosten: [1, 1], zuidoosten: [1, -1], zuidwesten: [-1, -1], noordwesten: [-1, 1] };
    const r = K(Object.keys(T)), s = R(1, 3), x = T[r][0] > 0 ? R(0, n - 1 - s) : R(s, n - 1), y = T[r][1] > 0 ? R(0, n - 1 - s) : R(s, n - 1);
    const twee = [{ ...d[0], x, y }, { ...d[1], x: x + T[r][0] * s, y: y + T[r][1] * s }];
    return { soort: 'kaart', tekst: `Je staat bij ${twee[0].naam}. In welke richting staat ${twee[1].naam}?`, svg: kaart(n, twee, { roos: 1 }), ...keuze('het ' + r, Object.keys(T).map(v => 'het ' + v)), uitleg: `Boven is het noorden, rechts het oosten. ${twee[1].naam[0].toUpperCase() + twee[1].naam.slice(1)} staat schuin: ${T[r][1] > 0 ? 'omhoog' : 'omlaag'} en naar ${T[r][0] > 0 ? 'rechts' : 'links'}. Dat is het ${r}.` };
  }
  for (let q = 0; q < 200; q++) {
    let x = a.x, y = a.y; const st = [], as = Math.random() < .5; const nst = niv >= 3 ? 3 : 2; let ok = true;
    for (let i = 0; i < nst && ok; i++) { const r = K((i % 2 === 0) === as ? ['noorden', 'zuiden'] : ['oosten', 'westen']), s = R(1, 3); if (st.some(p => RI[p[0]][0] === -RI[r][0] && RI[p[0]][1] === -RI[r][1])) { ok = false; break; } x += RI[r][0] * s; y += RI[r][1] * s; st.push([r, s]); if (x < 0 || y < 0 || x >= n || y >= n) ok = false; }
    if (!ok) continue;
    const zin = st.map(([r, s]) => `${s} ${s === 1 ? 'vak' : 'vakken'} naar het ${r}`), f = schud([[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1], [2 * a.x - x, y], [x, 2 * a.y - y], [x + 1, y + 1], [x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 1]].filter(p => p[0] >= 0 && p[1] >= 0 && p[0] < n && p[1] < n).map(p => vak(...p)));
    return { soort: 'kaart', tekst: `Je start bij ${a.naam}. Je loopt ${zin.length === 3 ? `${zin[0]}, ${zin[1]} en ${zin[2]}` : zin.join(' en ')}. In welk vak kom je uit?`, svg: kaart(n, [a, ...d.slice(1).filter(p => p.x !== x || p.y !== y)], { roos: 1 }), ...keuze(vak(x, y), f), uitleg: `Je start in vak ${vak(a.x, a.y)}. Noord is omhoog, zuid is omlaag, oost is naar rechts en west is naar links. Loop ${zin.join(', dan ')}. Je komt uit in vak ${vak(x, y)}.` };
  }
  return kaartVraag(0);
}

/* ---------- bouwplaat van een kubus ---------- */
function vouwt(c) { // rolt een dobbelsteen over de bouwplaat; geeft per hokje het vlak, of null als het niet past
  const s = new Set(c.map(String)), uit = {}, gezien = new Set(), stapel = [[c[0], [0, 1, 2, 3, 4, 5]]]; // onder, boven, noord, zuid, oost, west
  uit[String(c[0])] = 0; gezien.add(0);
  while (stapel.length) {
    const [[x, y], [o, b, nn, z, e, w]] = stapel.pop();
    for (const [dx, dy, r] of [[1, 0, [e, w, nn, z, b, o]], [-1, 0, [w, e, nn, z, o, b]], [0, -1, [nn, z, b, o, e, w]], [0, 1, [z, nn, o, b, e, w]]]) {
      const k = `${x + dx},${y + dy}`; if (!s.has(k) || k in uit) continue;
      if (gezien.has(r[0])) return null;
      gezien.add(r[0]); uit[k] = r[0]; stapel.push([[x + dx, y + dy], r]);
    }
  }
  return uit;
}
const PLATEN = (() => { const g = new Map(), f = new Map(); let laag = new Map([['0,0', [[0, 0]]]]); for (let i = 1; i < 6; i++) { const nw = new Map(); laag.forEach(c => c.forEach(([x, y]) => [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const p = [x + a, y + b]; if (c.some(q => q[0] === p[0] && q[1] === p[1])) return; const t = norm([...c, p]); nw.set(vorm(t), t); }))); laag = nw; } laag.forEach((c, k) => { (vouwt(c) ? g : f).set(k, c); }); return { goed: [...g.values()], fout: [...f.values()] }; })();
function plaatVraag(niv) {
  if (niv >= 4 && Math.random() < .5) { // welk vlak ligt ertegenover
    const c = K(standen(K(PLATEN.goed), true)), v = vouwt(c), kl = schud(['rood', 'blauw', 'groen', 'geel', 'wit', 'paars']), HEX = { rood: '#e57368', blauw: '#7cb7e8', groen: '#9ccc65', geel: '#ffe07a', wit: '#ffffff', paars: '#c3a3e6' }, z = 50, [b, h] = maat(c);
    const t = c.map(([x, y], i) => `<rect x="${x * z + 2}" y="${y * z + 2}" width="${z}" height="${z}" fill="${HEX[kl[i]]}" stroke="${INKT}" stroke-width="2.5"/><text x="${x * z + 2 + z / 2}" y="${y * z + 7 + z / 2}" font-size="14" font-weight="700" text-anchor="middle" fill="${INKT}">${kl[i]}</text>`).join('');
    const i = R(0, 5), tegen = { 0: 1, 1: 0, 2: 3, 3: 2, 4: 5, 5: 4 }[v[String(c[i])]], j = c.findIndex(p => v[String(p)] === tegen);
    return { soort: 'plaat', tekst: `Je vouwt deze bouwplaat tot een kubus. Welke kleur komt tegenover ${kl[i]}?`, svg: S(b * z + 4, h * z + 4, t, 'gekleurde bouwplaat'), ...keuze(kl[j], schud(kl.filter((_, k) => k !== i && k !== j))), uitleg: `Leg ${kl[i]} in gedachten op tafel en vouw de rest omhoog. Vlakken die elkaar raken, liggen nooit tegenover elkaar. In een rechte rij ligt het vlak dat één hokje overslaat ertegenover. Tegenover ${kl[i]} komt ${kl[j]}.` };
  }
  const goed = K(standen(K(PLATEN.goed), true)), fout = schud(PLATEN.fout.filter(c => Math.max(...maat(c)) <= (niv >= 4 ? 4 : 5))).slice(0, 3).map(c => K(standen(c, true)));
  return { soort: 'plaat', tekst: 'Welke bouwplaat kun je vouwen tot een dichte kubus?', ...plaatKeuze(goed, fout, x => los(x, { kleur: '#ffd98a', z: 20 })), uitleg: 'Een kubus heeft 6 vlakken. Kies één hokje als bodem en vouw de rest omhoog. Komen er twee hokjes op dezelfde plek, dan blijft er ergens een gat. Vier hokjes in een blokje van 2 bij 2 kan dus nooit.' };
}

/* ---------- bouwsels ---------- */
function bouwselVraag(niv, soort) {
  const [n, m, max] = [[2, 2, 2], [2, 3, 3], [2, 3, 3], [3, 3, 3], [3, 3, 4], [3, 3, 4]][niv], H = bouw(n, m, max), svg = bouwselSvg(H);
  const rij = H.map((r, i) => `${i === 0 ? 'achteraan' : i === n - 1 ? 'vooraan' : 'in het midden'} ${r.join(' + ')}`).join(', ');
  if (soort === 'blokken') return { soort, tekst: 'Hoeveel blokken zijn er gebruikt? Onder een blok ligt altijd een ander blok.', svg, ant: som(H), eenheid: 'blokken', uitleg: `Tel per toren hoe hoog hij is, ook de blokken die je niet ziet. Van links naar rechts: ${rij}. Samen ${som(H)} blokken.` };
  if (soort === 'hoogtes') {
    const m2 = new Map(), pl = h => h.map(r => r.join()).join('|');
    [H.map(r => r.slice().reverse()), H.slice().reverse()].concat(Array.from({ length: 30 }, () => { const h = H.map(r => r.slice()), y = R(0, n - 1), x = R(0, m - 1); h[y][x] = Math.max(0, h[y][x] + K([-1, 1])); return h; })).forEach(h => { if (pl(h) !== pl(H)) m2.set(pl(h), h); });
    return { soort, tekst: 'Je kijkt van boven. Elk getal zegt hoe hoog de toren daar is. Welke plattegrond hoort bij het bouwsel?', svg, ...plaatKeuze(H, schud([...m2.values()]), planSvg), uitleg: `Begin bij de achterste rij en ga van links naar rechts. Tel hoe hoog elke toren is: ${rij.replace(/ \+ /g, ', ')}. Een lege plek is 0.` };
  }
  const kant = niv >= 3 && Math.random() < .5 ? 'rechts' : 'voren', k = kant === 'voren' ? vooraanzicht(H) : zijaanzicht(H);
  return { soort: 'aanzicht', tekst: kant === 'voren' ? 'Je kijkt recht van voren naar het bouwsel, in de richting van de groene pijl. Wat zie je?' : 'Je loopt om het bouwsel heen en kijkt recht vanaf de rechterkant. De voorkant is dan links. Wat zie je?', svg,
    ...plaatKeuze(k, variaties(k, max + 1), x => los(silhouet(x), { kleur: '#f2b04a', z: 22 })), uitleg: `Kijk per rij alleen naar de hoogste toren. ${kant === 'voren' ? 'Van links naar rechts' : 'Van voor naar achter'} zijn die ${k.join(', ')} hoog.` };
}

window.MV_REKEN.meetkunde = {
  naam: 'De timmerwerkplaats', klus: 'Bouwklus', img: 'werkplaats', uitlegKort: 'Bouwen, spiegelen en plattegronden',
  soorten: [
    ['spiegel', 'spiegel', 'puzzel', 'puzzel', 'blokken', 'kaart', 'aanzicht'],
    ['spiegel', 'spiegel', 'puzzel', 'puzzel', 'blokken', 'kaart', 'aanzicht', 'hoogtes'],
    ['spiegel', 'puzzel', 'blokken', 'kaart', 'aanzicht', 'hoogtes', 'symmetrie'],
    ['spiegel', 'puzzel', 'blokken', 'kaart', 'aanzicht', 'hoogtes', 'symmetrie', 'plaat'],
    ['spiegel', 'puzzel', 'blokken', 'kaart', 'aanzicht', 'hoogtes', 'symmetrie', 'plaat'],
    ['spiegel', 'puzzel', 'blokken', 'kaart', 'aanzicht', 'hoogtes', 'symmetrie', 'plaat'],
  ],
  maak(niv, soort) {
    return soort === 'spiegel' ? spiegelVraag(niv) : soort === 'puzzel' ? puzzelVraag(niv) : soort === 'kaart' ? kaartVraag(niv) : soort === 'symmetrie' ? symmetrieVraag(niv) : soort === 'plaat' ? plaatVraag(niv) : bouwselVraag(niv, soort);
  },
};
window.MV_MEETKUNDE_TEST = { PLATEN, vouwt, vorm, samen };
})();
