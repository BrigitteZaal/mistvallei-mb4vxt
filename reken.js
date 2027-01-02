/* De Mistvallei — stap 2: de rekenonderdelen (akker, marktkraam, koeienstal, silo)
   Elk onderdeel heeft per verborgen niveau (M5, E5, M6, E6, M7, E7) een lijst soorten.
   maak(niv, soort) geeft een vraag:
   { soort, tekst, som?, ant, antTekst?, keuzes?, svg?, eenheid?, vorm?, uitleg }
   - som mag '□' bevatten: daar komt het antwoordvak. Anders komt het vak achter de som.
   - keuzes: dan tikt het kind een antwoord aan (ant is dan de goede tekst). */
(() => {
'use strict';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const K = l => l[Math.floor(Math.random() * l.length)];
const rnd = x => Math.round(x * 1000) / 1000;
const F = n => String(rnd(n)).replace('.', ',');
const G = n => n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f') : String(n); // grote getallen met smalle spatie
const E = n => Number.isInteger(rnd(n)) ? String(rnd(n)) : rnd(n).toFixed(2).replace('.', ','); // euro
const EU = n => '€ ' + E(n);
function schud(l) { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function keuze(goed, fout) {
  const l = [goed]; fout.forEach(f => { if (f !== undefined && !l.includes(f) && l.length < 4) l.push(f); });
  return { ant: goed, keuzes: schud(l) };
}
const NAMEN = ['Fatma', 'Mees', 'Opa Sjors', 'Noor', 'Jip', 'Boerin Lisa'];
const DIEREN = ['Bella', 'Klara', 'Mia', 'Rosa', 'Dikkie'];

/* ======================= SVG-tekeningen ======================= */
const S = (w, h, inner, label) => `<svg class="tekening" viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${label || ''}" style="max-width:100%;height:auto">${inner}</svg>`;
const INKT = '#4d2c14';

function getallenlijn(van, tot, stap, labels, pijl, opties = {}) {
  const w = 560, h = 96, x0 = 30, x1 = w - 30;
  const X = v => x0 + (v - van) / (tot - van) * (x1 - x0);
  let s = `<line x1="${x0 - 12}" y1="56" x2="${x1 + 12}" y2="56" stroke="${INKT}" stroke-width="3"/>`;
  const n = Math.round((tot - van) / stap);
  for (let k = 0; k <= n; k++) {
    const v = rnd(van + k * stap), groot = labels.some(l => Math.abs(l - v) < 1e-9) || k === 0 || k === n;
    s += `<line x1="${X(v)}" y1="${groot ? 44 : 49}" x2="${X(v)}" y2="${groot ? 68 : 63}" stroke="${INKT}" stroke-width="${groot ? 3 : 2}"/>`;
  }
  labels.forEach(l => { s += `<text x="${X(l)}" y="90" text-anchor="middle" font-size="17" font-weight="700" fill="${INKT}">${opties.komma ? F(l) : G(l)}</text>`; });
  const px = X(pijl);
  s += `<path d="M${px} 40 l-9 -14 h6 v-16 h6 v16 h6 z" fill="#f08a24" stroke="${INKT}" stroke-width="2"/>`;
  return S(w, h, s, 'getallenlijn');
}

function klok(u, m) {
  const c = 100, rr = 88;
  let s = `<circle cx="${c}" cy="${c}" r="${rr}" fill="#fffdf6" stroke="${INKT}" stroke-width="6"/>`;
  for (let k = 0; k < 60; k++) {
    const a = k / 60 * 2 * Math.PI, l = k % 5 === 0 ? 10 : 4;
    s += `<line x1="${c + Math.sin(a) * (rr - 4)}" y1="${c - Math.cos(a) * (rr - 4)}" x2="${c + Math.sin(a) * (rr - 4 - l)}" y2="${c - Math.cos(a) * (rr - 4 - l)}" stroke="${INKT}" stroke-width="${k % 5 === 0 ? 3 : 1.5}"/>`;
  }
  for (let k = 1; k <= 12; k++) { const a = k / 12 * 2 * Math.PI; s += `<text x="${c + Math.sin(a) * (rr - 26)}" y="${c - Math.cos(a) * (rr - 26) + 7}" text-anchor="middle" font-size="20" font-weight="800" fill="${INKT}">${k}</text>`; }
  const au = ((u % 12) + m / 60) / 12 * 2 * Math.PI, am = m / 60 * 2 * Math.PI;
  s += `<line x1="${c}" y1="${c}" x2="${c + Math.sin(au) * 46}" y2="${c - Math.cos(au) * 46}" stroke="${INKT}" stroke-width="8" stroke-linecap="round"/>`;
  s += `<line x1="${c}" y1="${c}" x2="${c + Math.sin(am) * 70}" y2="${c - Math.cos(am) * 70}" stroke="#f08a24" stroke-width="5" stroke-linecap="round"/>`;
  s += `<circle cx="${c}" cy="${c}" r="7" fill="${INKT}"/>`;
  return `<svg class="tekening klok" viewBox="0 0 200 200" width="190" role="img" aria-label="klok">${s}</svg>`;
}

function geldTekening(centen) { // lijst in centen
  let x = 8, s = '';
  const items = centen.slice().sort((a, b) => b - a);
  const delen = [];
  items.forEach(v => {
    if (v >= 500) { delen.push(`<g transform="translate(${x},14)"><rect width="96" height="54" rx="6" fill="${v === 500 ? '#c9c2b6' : v === 1000 ? '#e6a6a0' : v === 2000 ? '#9fc3e8' : '#f1c27d'}" stroke="${INKT}" stroke-width="2.5"/><text x="48" y="36" text-anchor="middle" font-size="22" font-weight="800" fill="${INKT}">€ ${v / 100}</text></g>`); x += 104; }
    else {
      const r = v >= 100 ? 28 : v >= 10 ? 24 : 20, kleur = v >= 100 ? '#e9c54a' : v >= 10 ? '#e7c96a' : '#d08a4c';
      delen.push(`<g transform="translate(${x + r},41)"><circle r="${r}" fill="${kleur}" stroke="${INKT}" stroke-width="2.5"/>${v === 200 || v === 100 ? `<circle r="${r - 7}" fill="#d9dbe0" stroke="${INKT}" stroke-width="1.5"/>` : ''}<text y="6" text-anchor="middle" font-size="${v >= 100 ? 17 : 15}" font-weight="800" fill="${INKT}">${v >= 100 ? '€' + v / 100 : v + 'ct'}</text></g>`); x += 2 * r + 8;
    }
  });
  s = delen.join('');
  return S(Math.max(x, 120), 82, s, 'geld');
}

function liniaal(van, tot, max, opties = {}) { // in cm; potlood van 'van' tot 'tot'
  const sc = 34, x0 = 20, w = x0 * 2 + max * sc;
  let s = `<rect x="${x0 - 10}" y="58" width="${max * sc + 20}" height="46" rx="5" fill="#ffe7a3" stroke="${INKT}" stroke-width="2.5"/>`;
  for (let k = 0; k <= max * 10; k++) {
    const x = x0 + k / 10 * sc, l = k % 10 === 0 ? 18 : k % 5 === 0 ? 12 : 6;
    if (!opties.mm && k % 5 !== 0) continue;
    s += `<line x1="${x}" y1="58" x2="${x}" y2="${58 + l}" stroke="${INKT}" stroke-width="${k % 10 === 0 ? 2 : 1}"/>`;
    if (k % 10 === 0) s += `<text x="${x}" y="98" text-anchor="middle" font-size="14" font-weight="700" fill="${INKT}">${k / 10}</text>`;
  }
  const a = x0 + van * sc, b = x0 + tot * sc;
  s += `<rect x="${a}" y="22" width="${b - a - 22}" height="24" fill="#f2b233" stroke="${INKT}" stroke-width="2.5"/><path d="M${b - 22} 22 L${b} 34 L${b - 22} 46 z" fill="#f6dcb0" stroke="${INKT}" stroke-width="2.5"/><path d="M${b - 6} 31 L${b} 34 L${b - 6} 37 z" fill="${INKT}"/><rect x="${a - 10}" y="22" width="10" height="24" rx="3" fill="#ef8fa0" stroke="${INKT}" stroke-width="2.5"/>`;
  s += `<line x1="${a}" y1="46" x2="${a}" y2="58" stroke="#d24b3a" stroke-dasharray="3 2" stroke-width="2"/><line x1="${b}" y1="46" x2="${b}" y2="58" stroke="#d24b3a" stroke-dasharray="3 2" stroke-width="2"/>`;
  return S(w, 108, s, 'liniaal met potlood');
}

function maatbeker(max, stap, waarde, eenheid, labelElke) {
  const h = 220, top = 20, bodem = 200, x0 = 110, br = 110;
  const Y = v => bodem - v / max * (bodem - top - 10);
  let s = `<rect x="${x0}" y="${Y(waarde)}" width="${br}" height="${bodem - Y(waarde)}" fill="#9fd3f2"/>`;
  s += `<path d="M${x0} ${top} V${bodem} H${x0 + br} V${top}" fill="none" stroke="${INKT}" stroke-width="4"/><path d="M${x0 + br} ${top + 10} q22 0 22 30 v40 q0 20 -22 20" fill="none" stroke="${INKT}" stroke-width="4"/>`;
  const n = Math.round(max / stap);
  for (let k = 1; k <= n; k++) {
    const v = rnd(k * stap), y = Y(v), lab = Math.abs(v / labelElke - Math.round(v / labelElke)) < 1e-9;
    s += `<line x1="${x0}" y1="${y}" x2="${x0 + (lab ? 30 : 16)}" y2="${y}" stroke="${INKT}" stroke-width="${lab ? 3 : 2}"/>`;
    if (lab) s += `<text x="${x0 - 8}" y="${y + 6}" text-anchor="end" font-size="16" font-weight="700" fill="${INKT}">${F(v)} ${eenheid}</text>`;
  }
  return S(270, h, s, 'maatbeker');
}

function weegschaal(max, stap, waarde, eenheid, labelElke) {
  const cx = 150, cy = 150, rr = 110;
  const A = v => Math.PI * (0.92 - 0.84 * v / max); // 0 links, max rechts
  let s = `<rect x="40" y="40" width="220" height="150" rx="24" fill="#e45b4b" stroke="${INKT}" stroke-width="4"/><path d="M${cx - rr} ${cy} A${rr} ${rr} 0 0 1 ${cx + rr} ${cy} Z" fill="#fffdf6" stroke="${INKT}" stroke-width="3"/><rect x="70" y="14" width="160" height="22" rx="8" fill="#bfc6cf" stroke="${INKT}" stroke-width="3"/>`;
  const n = Math.round(max / stap); let labs = '';
  for (let k = 0; k <= n; k++) {
    const v = rnd(k * stap), a = A(v), lab = Math.abs(v / labelElke - Math.round(v / labelElke)) < 1e-9;
    const r1 = rr - 4, r2 = rr - (lab ? 18 : 10);
    s += `<line x1="${cx + Math.cos(a) * r1}" y1="${cy - Math.sin(a) * r1}" x2="${cx + Math.cos(a) * r2}" y2="${cy - Math.sin(a) * r2}" stroke="${INKT}" stroke-width="${lab ? 3 : 1.6}"/>`;
    if (lab) labs += `<text x="${cx + Math.cos(a) * (rr - 36)}" y="${cy - Math.sin(a) * (rr - 36) + 5}" text-anchor="middle" font-size="13" font-weight="800" fill="${INKT}" stroke="#fffdf6" stroke-width="5" paint-order="stroke">${F(v)}</text>`;
  }
  const a = A(waarde);
  s += `<line x1="${cx}" y1="${cy}" x2="${cx + Math.cos(a) * (rr - 12)}" y2="${cy - Math.sin(a) * (rr - 12)}" stroke="#d24b3a" stroke-width="4" stroke-linecap="round" opacity=".9"/>` + labs + `<circle cx="${cx}" cy="${cy}" r="8" fill="${INKT}"/>`;
  s += `<text x="${cx}" y="178" text-anchor="middle" font-size="16" font-weight="800" fill="#fff">${eenheid}</text>`;
  return S(300, 200, s, 'weegschaal');
}

function hokjes(rechthoeken, kolom = 12, rij = 7) { // [[x,y,b,h], ...] in hokjes
  const z = 28, w = kolom * z + 2, h = rij * z + 2;
  let s = '';
  rechthoeken.forEach(([x, y, b, hh]) => { s += `<rect x="${x * z + 1}" y="${y * z + 1}" width="${b * z}" height="${hh * z}" fill="#9ccc65"/>`; });
  for (let i = 0; i <= kolom; i++) s += `<line x1="${i * z + 1}" y1="1" x2="${i * z + 1}" y2="${h - 1}" stroke="#c9b894" stroke-width="1"/>`;
  for (let j = 0; j <= rij; j++) s += `<line x1="1" y1="${j * z + 1}" x2="${w - 1}" y2="${j * z + 1}" stroke="#c9b894" stroke-width="1"/>`;
  // omtrek: randen van gevulde cellen die grenzen aan lege cellen
  const vol = new Set(); rechthoeken.forEach(([x, y, b, hh]) => { for (let i = x; i < x + b; i++) for (let j = y; j < y + hh; j++) vol.add(i + ',' + j); });
  vol.forEach(k => {
    const [i, j] = k.split(',').map(Number), X = i * z + 1, Y = j * z + 1;
    if (!vol.has(i + ',' + (j - 1))) s += `<line x1="${X}" y1="${Y}" x2="${X + z}" y2="${Y}" stroke="${INKT}" stroke-width="3"/>`;
    if (!vol.has(i + ',' + (j + 1))) s += `<line x1="${X}" y1="${Y + z}" x2="${X + z}" y2="${Y + z}" stroke="${INKT}" stroke-width="3"/>`;
    if (!vol.has((i - 1) + ',' + j)) s += `<line x1="${X}" y1="${Y}" x2="${X}" y2="${Y + z}" stroke="${INKT}" stroke-width="3"/>`;
    if (!vol.has((i + 1) + ',' + j)) s += `<line x1="${X + z}" y1="${Y}" x2="${X + z}" y2="${Y + z}" stroke="${INKT}" stroke-width="3"/>`;
  });
  let omtrek = 0; vol.forEach(k => { const [i, j] = k.split(',').map(Number); [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(([a, b]) => { if (!vol.has((i + a) + ',' + (j + b))) omtrek++; }); });
  return { svg: S(w, h, s, 'figuur op hokjespapier'), opp: vol.size, omtrek };
}

function staafgrafiek(namen, waarden, stap, max, eenheid) {
  const w = 460, h = 250, x0 = 56, y0 = 210, top = 20;
  const Y = v => y0 - v / max * (y0 - top);
  let s = '';
  for (let v = 0; v <= max + 1e-9; v += stap) { s += `<line x1="${x0}" y1="${Y(v)}" x2="${w - 10}" y2="${Y(v)}" stroke="#d8c7a1" stroke-width="1.5"/><text x="${x0 - 8}" y="${Y(v) + 5}" text-anchor="end" font-size="14" font-weight="700" fill="${INKT}">${F(v)}</text>`; }
  const bw = (w - x0 - 20) / namen.length;
  namen.forEach((n, i) => {
    const x = x0 + 10 + i * bw;
    s += `<rect x="${x + bw * .15}" y="${Y(waarden[i])}" width="${bw * .7}" height="${y0 - Y(waarden[i])}" fill="${['#f08a24', '#5aa63c', '#4f8fd1', '#c75c9a', '#d9b23a'][i % 5]}" stroke="${INKT}" stroke-width="2"/>`;
    s += `<text x="${x + bw / 2}" y="${y0 + 22}" text-anchor="middle" font-size="15" font-weight="700" fill="${INKT}">${n}</text>`;
  });
  s += `<line x1="${x0}" y1="${top - 6}" x2="${x0}" y2="${y0}" stroke="${INKT}" stroke-width="3"/><line x1="${x0}" y1="${y0}" x2="${w - 10}" y2="${y0}" stroke="${INKT}" stroke-width="3"/>`;
  s += `<text x="10" y="12" font-size="13" font-weight="700" fill="${INKT}">${eenheid}</text>`;
  return S(w, h, s, 'staafgrafiek');
}

function tabel(kop, rijen) {
  return `<table class="vraag-tabel"><thead><tr>${kop.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${rijen.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}

/* ======================= hulpjes voor tijd ======================= */
const UUR = ['twaalf', 'een', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf'];
const uw = u => UUR[((u % 12) + 12) % 12];
function klokWoorden(u, m) {
  const h = uw(u), n = uw(u + 1);
  switch (m) {
    case 0: return `${h} uur`;
    case 5: return `vijf over ${h}`;
    case 10: return `tien over ${h}`;
    case 15: return `kwart over ${h}`;
    case 20: return `tien voor half ${n}`;
    case 25: return `vijf voor half ${n}`;
    case 30: return `half ${n}`;
    case 35: return `vijf over half ${n}`;
    case 40: return `tien over half ${n}`;
    case 45: return `kwart voor ${n}`;
    case 50: return `tien voor ${n}`;
    case 55: return `vijf voor ${n}`;
  }
  return `${m} minuten over ${h}`;
}
const dig = (u, m) => `${String(((u % 24) + 24) % 24).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
const plusMin = (u, m, d) => { const t = ((u * 60 + m + d) % 1440 + 1440) % 1440; return [Math.floor(t / 60), t % 60]; };
const DAGEN = ['maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag', 'zondag'];
const MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const MDAGEN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const duurTekst = min => { const u = Math.floor(min / 60), m = min % 60; return u && m ? `${u} uur en ${m} minuten` : u ? `${u} uur` : `${m} minuten`; };

/* ======================= DE AKKER: getallen, plus en min ======================= */
const GETALLEN = {
  naam: 'De akker', klus: 'Oogstklus', img: 'akker', uitlegKort: 'Getallen, plus en min',
  soorten: [
    ['lijn', 'plus', 'min', 'ontbreekt', 'splits', 'rij', 'vergelijk'],
    ['lijn', 'plus', 'min', 'ontbreekt', 'afronden', 'rij', 'verhaal'],
    ['lijn', 'plus', 'min', 'splits', 'afronden', 'verhaal', 'rij'],
    ['plus', 'min', 'schatten', 'breuk', 'lijn', 'verhaal'],
    ['plus', 'min', 'breuk', 'procent', 'afronden', 'lijn'],
    ['procent', 'breuk', 'negatief', 'plus', 'min', 'schatten'],
  ],
  maak(niv, soort) {
    switch (soort) {
      case 'lijn': {
        const cfg = [[0, 100, 10, 10, 5], [0, 1000, 100, 100, 50], [0, 10000, 1000, 2000, 500], [2000, 3000, 100, 500, 50], [0, 2, 0.1, 1, 0.1], [0, 1, 0.1, 0.5, 0.05]][niv];
        const [van, tot, stap, labElke, fijn] = cfg;
        const n = Math.round((tot - van) / fijn);
        let k; do { k = R(1, n - 1); } while (Math.abs((k * fijn) % labElke) < 1e-9);
        const ant = rnd(van + k * fijn);
        const labels = []; for (let v = van; v <= tot + 1e-9; v = rnd(v + labElke)) labels.push(rnd(v));
        return { soort, tekst: 'Bij welk getal staat de pijl?', svg: getallenlijn(van, tot, fijn < stap ? (niv === 5 ? 0.05 : fijn) : stap, labels, ant, { komma: niv >= 4 }), ant,
          uitleg: `Kijk eerst hoeveel elk streepje waard is. Tussen ${F(labels[0])} en ${F(labels[1])} zitten ${Math.round(labElke / (niv === 5 ? 0.05 : Math.min(fijn, stap)))} stapjes, dus elk streepje is ${F(niv === 5 ? 0.05 : Math.min(fijn, stap))}. Tel dan vanaf het dichtstbijzijnde getal. De pijl staat bij ${F(ant)}.` };
      }
      case 'plus': {
        let a, b;
        if (niv === 0) { a = R(15, 68); b = R(12, 99 - a); if ((a % 10) + (b % 10) < 10) b = Math.min(99 - a, b + (10 - (a % 10) - (b % 10))); }
        else if (niv === 1) { a = R(120, 680); b = R(25, 300); if (a + b > 999) b = 999 - a; }
        else if (niv === 2) { a = R(1200, 6800); b = R(150, 2500); }
        else if (niv === 3) { a = R(12000, 68000); b = R(1500, 25000); }
        else if (niv === 4) { a = R(12, 89) / 10; b = R(12, 79) / 10; }
        else { a = R(105, 899) / 100; b = R(15, 450) / 100; }
        const ant = rnd(a + b);
        return { soort, som: `${niv >= 4 ? F(a) : G(a)} + ${niv >= 4 ? F(b) : G(b)} =`, ant, uitleg: plusUitleg(a, b, niv) };
      }
      case 'min': {
        let a, b;
        if (niv === 0) { a = R(41, 99); b = R(12, a - 10); if ((a % 10) >= (b % 10)) b = Math.min(a - 1, b + (a % 10) - (b % 10) + R(1, 3)); }
        else if (niv === 1) { a = R(300, 950); b = R(45, a - 50); }
        else if (niv === 2) { a = K([2000, 3000, 5000, R(2100, 9800)]); b = R(250, a - 200); }
        else if (niv === 3) { a = K([10000, 20000, R(15000, 90000)]); b = R(1500, a - 1000); }
        else if (niv === 4) { a = R(30, 99) / 10; b = R(11, Math.floor(a * 10) - 5) / 10; }
        else { a = K([5, 10, R(500, 999) / 100]); b = R(115, Math.floor(a * 100) - 50) / 100; }
        const ant = rnd(a - b);
        return { soort, som: `${niv >= 4 ? F(a) : G(a)} − ${niv >= 4 ? F(b) : G(b)} =`, ant, uitleg: minUitleg(a, b, niv) };
      }
      case 'ontbreekt': {
        const doel = niv === 0 ? 100 : K([500, 1000]);
        if (Math.random() < .5) { const a = niv === 0 ? R(21, 79) : R(120, doel - 30); return { soort, som: `${a} + □ = ${doel}`, ant: doel - a, uitleg: `Spring van ${a} naar ${doel}. Eerst naar het volgende tiental of honderdtal, dan verder. Samen is dat ${doel - a}. Controleer: ${a} + ${doel - a} = ${doel}.` }; }
        const a = niv === 0 ? R(60, 99) : R(300, 900), b = niv === 0 ? R(12, a - 20) : R(45, a - 60);
        return { soort, som: `${a} − □ = ${a - b}`, ant: b, uitleg: `Hoeveel moet je van ${a} afhalen om op ${a - b} te komen? Dat is het verschil: ${a} − ${a - b} = ${b}.` };
      }
      case 'splits': {
        if (niv === 0) { const h = R(1, 9), t = R(0, 9), e = R(0, 9); return { soort, tekst: `${h} honderdtallen, ${t} tientallen en ${e} eenheden. Welk getal is dat?`, ant: h * 100 + t * 10 + e, uitleg: `${h} honderdtallen = ${h * 100}, ${t} tientallen = ${t * 10} en ${e} eenheden = ${e}. Samen ${h * 100 + t * 10 + e}.` }; }
        const d = R(1, 9), h = R(0, 9), t = R(0, 9), e = R(0, 9), getal = d * 1000 + h * 100 + t * 10 + e;
        if (Math.random() < .5) return { soort, tekst: `${d} duizendtallen, ${h} honderdtallen, ${t} tientallen en ${e} eenheden. Welk getal is dat?`, ant: getal, uitleg: `${d * 1000} + ${h * 100} + ${t * 10} + ${e} = ${getal}. Elk cijfer staat op zijn eigen plek.` };
        const plek = K([['honderdtallen', h], ['tientallen', t], ['duizendtallen', d]]);
        return { soort, tekst: `Welk cijfer staat op de plek van de ${plek[0]} in ${getal}?`, ant: plek[1], uitleg: `Van rechts naar links: eenheden, tientallen, honderdtallen, duizendtallen. In ${getal} staat bij de ${plek[0]} een ${plek[1]}.` };
      }
      case 'rij': {
        const stap = K([[10, 5, 2], [10, 20, 50, 25], [25, 50, 100, 250], [250, 500, 1000], [0.5, 0.25], [0.25, 0.2]][niv]);
        const omlaag = Math.random() < .35, start = omlaag ? stap * R(8, 20) : stap * R(1, 15);
        const l = [0, 1, 2, 3].map(k => rnd(start + (omlaag ? -1 : 1) * k * stap));
        return { soort, tekst: 'Welk getal komt er daarna?', som: `${l.slice(0, 3).map(niv >= 4 ? F : G).join(', ')}, □`, ant: l[3], uitleg: `De getallen gaan steeds ${omlaag ? 'omlaag' : 'omhoog'} met ${F(stap)}. ${F(l[2])} ${omlaag ? '−' : '+'} ${F(stap)} = ${F(l[3])}.` };
      }
      case 'vergelijk': {
        let c; do { c = [R(1, 9), R(0, 9), R(1, 9)]; } while (new Set(c).size < 3);
        const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map(p => p.map(i => c[i])).filter(p => p[0] !== 0).map(p => +p.join(''));
        const uniek = [...new Set(perms)].slice(0, 4), max = Math.max(...uniek);
        const k = keuze(String(max), uniek.filter(x => x !== max).map(String));
        return { soort, tekst: 'Welk getal is het grootst?', ...k, uitleg: `Kijk eerst naar de honderdtallen: het grootste cijfer vooraan wint. Zijn die gelijk, kijk dan naar de tientallen. Het grootste getal is ${max}.` };
      }
      case 'afronden': {
        if (niv <= 1) { const g = R(101, 989); const ant = Math.round(g / 10) * 10; return { soort, tekst: `Rond ${g} af op tientallen.`, ant, uitleg: `Kijk naar de eenheden: ${g % 10}. Bij 5 of meer ga je omhoog, bij minder dan 5 omlaag. Dus ${ant}.` }; }
        if (niv <= 3) { const g = R(1010, 9890); const ant = Math.round(g / 100) * 100; return { soort, tekst: `Rond ${g} af op honderdtallen.`, ant, uitleg: `Kijk naar de tientallen: ${Math.floor(g / 10) % 10}. Bij 5 of meer ga je omhoog, anders omlaag. Dus ${ant}.` }; }
        const g = (R(10, 98) * 10 + R(1, 9)) / 10; const ant = Math.round(g); return { soort, tekst: `Rond ${F(g)} af op een heel getal.`, ant, uitleg: `Kijk naar het cijfer achter de komma: ${Math.round(g * 10) % 10}. Bij 5 of meer ga je omhoog, anders omlaag. Dus ${ant}.` };
      }
      case 'verhaal': {
        const n = K(NAMEN);
        if (niv <= 1) { const a = niv === 0 ? R(30, 70) : R(250, 600), b = niv === 0 ? R(12, 29) : R(120, 300);
          return Math.random() < .5 ? { soort, tekst: `${n} plukt ${a} appels. Daarna nog ${b}. Hoeveel appels zijn dat samen?`, ant: a + b, uitleg: `Samen betekent erbij: ${a} + ${b} = ${a + b}.` }
            : { soort, tekst: `Op de akker staan ${a + b} kolen. ${n} oogst er ${b}. Hoeveel kolen staan er nog?`, ant: a, uitleg: `Er gaan er ${b} af: ${a + b} − ${b} = ${a}.` }; }
        const a = R(1200, 4800), b = R(350, 1900);
        return Math.random() < .5 ? { soort, tekst: `In de schuur liggen ${a} kilo aardappels. ${n} brengt er nog ${b} kilo bij. Hoeveel kilo is het nu?`, ant: a + b, uitleg: `Erbij: ${a} + ${b} = ${a + b}.` }
          : { soort, tekst: `De silo kan ${a + b} kilo graan bevatten. Er zit al ${a} kilo in. Hoeveel kilo kan er nog bij?`, ant: b, uitleg: `Het verschil: ${a + b} − ${a} = ${b}.` };
      }
      case 'schatten': {
        const a = R(2, 8) * 100 + K([-3, -2, -1, 1, 2, 3]), b = R(2, 8) * 100 + K([-2, -1, 1, 2]);
        const plus = Math.random() < .6, goed = plus ? Math.round(a / 100) * 100 + Math.round(b / 100) * 100 : Math.round(a / 100) * 100 - Math.round(b / 100) * 100;
        if (!plus && goed <= 0) return GETALLEN.maak(niv, 'plus');
        const k = keuze(String(goed), [goed - 100, goed + 100, goed + 200, goed - 200].filter(x => x > 0).map(String));
        return { soort, tekst: `Ongeveer hoeveel is ${a} ${plus ? '+' : '−'} ${b}?`, ...k, uitleg: `Maak er ronde getallen van: ${a} is ongeveer ${Math.round(a / 100) * 100} en ${b} is ongeveer ${Math.round(b / 100) * 100}. Dat is ongeveer ${goed}.` };
      }
      case 'breuk': {
        if (niv === 5 && Math.random() < .5) {
          const set = K([['3/4', ['2/4', '1/3', '1/2']], ['2/3', ['1/2', '1/3', '1/4']], ['5/8', ['1/2', '3/8', '1/4']], ['4/5', ['3/4', '2/3', '1/2']]]);
          return { soort, tekst: 'Welke breuk is het grootst?', ...keuze(set[0], set[1]), uitleg: `Denk aan een pizza. Hoe meer van de pizza je krijgt, hoe groter de breuk. ${set[0]} is het meest. Tip: vergelijk elke breuk met een half.` };
        }
        const noem = niv === 3 ? K([2, 4, 10, 5]) : K([3, 4, 5, 8, 10]), teller = niv === 3 ? 1 : R(1, noem - 1);
        const deel = R(2, niv === 3 ? 12 : 15), tot = noem * deel;
        return { soort, som: `${teller}/${noem} deel van ${tot} =`, ant: teller * deel, uitleg: `Eerst ${tot} : ${noem} = ${deel}. Dat is 1/${noem} deel.${teller > 1 ? ` Je hebt ${teller} delen nodig: ${teller} × ${deel} = ${teller * deel}.` : ''}` };
      }
      case 'procent': {
        const p = niv === 4 ? K([50, 25, 10]) : K([10, 20, 25, 75, 5]);
        const basis = p === 25 || p === 75 ? R(2, 20) * 4 : p === 5 ? R(2, 20) * 20 : R(2, 30) * 10;
        const ant = basis * p / 100;
        const hoe = p === 50 ? 'de helft' : p === 25 ? 'een kwart: deel door 4' : p === 75 ? 'drie kwart: eerst een kwart, dan keer 3' : p === 10 ? 'een tiende: deel door 10' : p === 20 ? 'eerst 10 procent, dan keer 2' : 'eerst 10 procent, dan de helft daarvan';
        return { soort, som: `${p}% van ${basis} =`, ant, uitleg: `${p}% is ${hoe}. Van ${basis} is dat ${F(ant)}.` };
      }
      case 'negatief': {
        const t = -R(2, 9), d = R(3, 14), ant = t + d, wt = v => (v < 0 ? '−' : '') + Math.abs(v) + ' °C';
        return { soort, tekst: `Het is 's ochtends ${wt(t)}. Overdag wordt het ${d} graden warmer. Hoe warm is het dan?`, ...keuze(wt(ant), [wt(-t + d), wt(t - d), wt(ant + 1), wt(-ant)]), uitleg: `Ga vanaf ${wt(t)} ${d} stapjes omhoog op de thermometer. Na ${-t} stapjes ben je bij 0 °C, daarna nog ${d + t} stapjes. Dan is het ${wt(ant)}.` };
      }
    }
  },
};
function plusUitleg(a, b, niv) {
  if (niv >= 4) return `Zet de komma's onder elkaar. Tel de hele getallen en de cijfers achter de komma apart op. ${F(a)} + ${F(b)} = ${F(a + b)}.`;
  const t = Math.floor(b / (niv === 0 ? 10 : niv === 1 ? 100 : 1000)) * (niv === 0 ? 10 : niv === 1 ? 100 : 1000), rest = b - t;
  return `Splits ${G(b)} in ${G(t)} en ${G(rest)}. ${G(a)} + ${G(t)} = ${G(a + t)}. Dan nog ${G(rest)} erbij: ${G(a + b)}.`;
}
function minUitleg(a, b, niv) {
  if (niv >= 4) return `Zet de komma's onder elkaar. ${F(a)} − ${F(b)}: haal eerst de hele getallen eraf, dan wat achter de komma staat. Het antwoord is ${F(a - b)}.`;
  if (niv === 0) { const t = Math.floor(b / 10) * 10; return `Splits ${b} in ${t} en ${b - t}. ${a} − ${t} = ${a - t}. Dan nog ${b - t} eraf: ${a - b}.`; }
  return `Je kunt ook optellen: hoeveel moet er bij ${G(b)} om op ${G(a)} te komen? Spring naar een rond getal en dan verder. Het verschil is ${G(a - b)}.`;
}

/* ======================= DE MARKTKRAAM: geld ======================= */
const WAREN = [['een pot honing', 'potten honing'], ['een kaas', 'kazen'], ['een fles melk', 'flessen melk'], ['een zak appels', 'zakken appels'], ['een doos eieren', 'dozen eieren'], ['een pompoen', 'pompoenen'], ['een bos bloemen', 'bossen bloemen']];
function bedragMunten(centen, briefjes) {
  const soorten = (briefjes ? [2000, 1000, 500] : [500]).concat([200, 100, 50, 20, 10, 5]);
  const l = []; let rest = centen;
  soorten.forEach(s => { while (rest >= s && l.length < 9) { l.push(s); rest -= s; } });
  return l;
}
const GELD = {
  naam: 'De marktkraam', klus: 'Marktdag', img: 'marktkraam', uitlegKort: 'Rekenen met geld',
  soorten: [
    ['tellen', 'terug', 'samen', 'keer', 'genoeg'],
    ['tellen', 'terug', 'samen', 'keer', 'genoeg'],
    ['terug', 'samen', 'keer', 'perstuk', 'korting', 'tellen'],
    ['perstuk', 'korting', 'terug', 'keer', 'besteKoop'],
    ['korting', 'perstuk', 'kilo', 'besteKoop', 'terug'],
    ['korting', 'kilo', 'besteKoop', 'perstuk', 'samen'],
  ],
  maak(niv, soort) {
    const w = K(WAREN);
    switch (soort) {
      case 'tellen': {
        const cent = niv === 0 ? R(3, 18) * 50 : niv === 1 ? R(25, 190) * 10 : R(30, 90) * 50 + K([0, 20, 70]);
        const l = bedragMunten(cent, niv >= 1);
        return { soort, tekst: 'Hoeveel geld is dit samen?', svg: geldTekening(l), ant: cent / 100, vorm: 'geld', uitleg: `Begin bij het grootste bedrag en tel steeds verder: ${l.map(v => v >= 100 ? '€ ' + v / 100 : v + ' ct').join(', ')}. Samen is dat ${EU(cent / 100)}.` };
      }
      case 'terug': {
        const betaal = [5, 10, 20, 50, 50, 50][niv];
        const prijs = niv === 0 ? R(2, 8) / 2 : niv === 1 ? R(15, 95) / 10 : niv <= 3 ? R(60, betaal * 20 - 30) * 5 / 100 : R(300, 960) * 5 / 100;
        const p = Math.min(prijs, betaal - 0.5), ant = rnd(betaal - p);
        const ding = betaal >= 20 ? K(['Een zak kippenvoer', 'Een nieuwe emmer', 'Een hark', 'Een zak zaaigoed', 'Een tuinslang']) : w[0][0].toUpperCase() + w[0].slice(1);
        return { soort, tekst: `${ding} kost ${EU(p)}. Je betaalt met een briefje van € ${betaal}. Hoeveel krijg je terug?`, ant, vorm: 'geld', uitleg: `Tel op vanaf de prijs tot € ${betaal}: van ${EU(p)} naar een rond bedrag en dan verder. Of reken € ${betaal} − ${EU(p)} = ${EU(ant)}.` };
      }
      case 'samen': {
        const n = niv >= 5 ? 3 : 2, prijzen = [];
        for (let k = 0; k < n; k++) prijzen.push(niv === 0 ? R(1, 6) + K([0, 0.5]) : R(22, 138) * 5 / 100 + (niv >= 2 ? R(0, 9) : 0));
        const ant = rnd(prijzen.reduce((a, b) => a + b, 0));
        const items = schud(WAREN).slice(0, n).map(x => x[0]);
        return { soort, tekst: `Je koopt ${items.slice(0, -1).join(', ')} en ${items[n - 1]}. Dat kost ${prijzen.slice(0, -1).map(EU).join(', ')} en ${EU(prijzen[n - 1])}. Hoeveel betaal je samen?`, ant, vorm: 'geld', uitleg: `Tel eerst de hele euro's op, dan de centen. Samen ${EU(ant)}.` };
      }
      case 'keer': {
        const n = R(2, niv <= 1 ? 5 : 8), p = niv === 0 ? R(1, 5) : niv === 1 ? K([0.5, 1.5, 2.5, 1.2, 2.2]) : K([1.25, 2.4, 0.75, 1.15, 3.5, 2.25]);
        const ant = rnd(n * p);
        return { soort, tekst: `${w[0][0].toUpperCase() + w[0].slice(1)} kost ${EU(p)}. Je koopt ${n} ${w[1]}. Hoeveel moet je betalen?`, ant, vorm: 'geld', uitleg: `${n} × ${EU(p)}. Reken eerst de hele euro's: ${n} × ${Math.floor(p)} = ${n * Math.floor(p)}. Dan de centen: ${n} × ${Math.round((p % 1) * 100)} ct = ${n * Math.round((p % 1) * 100)} ct. Samen ${EU(ant)}.` };
      }
      case 'perstuk': {
        const n = K([2, 4, 5, 10]), stuk = niv <= 2 ? K([0.5, 1, 1.5, 2, 3]) : K([0.25, 0.75, 1.2, 0.4, 1.35]), tot = rnd(n * stuk);
        return { soort, tekst: `${n} ${w[1]} kosten samen ${EU(tot)}. Wat kost er één?`, ant: stuk, vorm: 'geld', uitleg: `Deel het totaal door ${n}: ${EU(tot)} : ${n} = ${EU(stuk)}. Tip: maak er centen van, ${Math.round(tot * 100)} : ${n} = ${Math.round(stuk * 100)} cent.` };
      }
      case 'korting': {
        if (niv <= 3) { const p = R(4, 15) + (niv === 3 ? K([0.5, 0.25, 0.75]) : 0), k = R(1, 3) + (niv === 3 ? 0.5 : 0); return { soort, tekst: `${w[0][0].toUpperCase() + w[0].slice(1)} kost ${EU(p)}. Vandaag krijg je ${EU(k)} korting. Wat betaal je?`, ant: rnd(p - k), vorm: 'geld', uitleg: `Korting gaat eraf: ${EU(p)} − ${EU(k)} = ${EU(p - k)}.` }; }
        const pr = niv === 4 ? K([10, 25, 50]) : K([20, 25, 30, 40, 75]);
        const p = pr === 25 || pr === 75 ? R(2, 12) * 4 : R(2, 12) * 5 * (pr === 30 ? 2 : 1);
        const ant = rnd(p - p * pr / 100);
        return { soort, tekst: `Een kruiwagen kost ${EU(p)}. Je krijgt ${pr}% korting. Wat betaal je nog?`, ant, vorm: 'geld', uitleg: `Eerst de korting: ${pr}% van ${EU(p)} = ${EU(p * pr / 100)}. Die gaat eraf: ${EU(p)} − ${EU(p * pr / 100)} = ${EU(ant)}.` };
      }
      case 'genoeg': {
        const cent = niv === 0 ? K([130, 170, 250, 320, 180]) : K([235, 165, 345, 285, 415]);
        const goed = bedragMunten(cent, false);
        const fout1 = goed.slice(); fout1[fout1.length - 1] = fout1[fout1.length - 1] === 10 ? 20 : 10;
        const fout2 = goed.slice(0, -1); const fout3 = goed.concat([niv === 0 ? 50 : 20]);
        const t = l => l.map(v => v >= 100 ? '€' + v / 100 : v + ' ct').join(' + ');
        return { soort, tekst: `Welke munten zijn samen precies ${EU(cent / 100)}?`, ...keuze(t(goed), [t(fout1), t(fout2), t(fout3)].filter(x => x !== t(goed))), uitleg: `Tel bij elke rij de munten op. ${t(goed)} = ${EU(cent / 100)}.` };
      }
      case 'kilo': {
        const pk = K([8, 12, 16, 20, 6]), g = K([250, 500, 750, 100, 200]);
        const ant = rnd(pk * g / 1000);
        return { soort, tekst: `Kaas kost ${EU(pk)} per kilo. Je koopt ${g} gram. Wat betaal je?`, ant, vorm: 'geld', uitleg: `1 kilo is 1000 gram. ${g} gram is ${g === 250 ? 'een kwart' : g === 500 ? 'de helft' : g === 750 ? 'drie kwart' : g === 100 ? 'een tiende' : 'een vijfde'} kilo. Dat deel van ${EU(pk)} is ${EU(ant)}.` };
      }
      case 'besteKoop': {
        const opties = K([
          [['2 kilo voor € 3', 1.5], ['1 kilo voor € 1,80', 1.8], ['500 gram voor € 1', 2]],
          [['6 eieren voor € 1,50', 0.25], ['10 eieren voor € 2', 0.2], ['4 eieren voor € 1,20', 0.3]],
          [['3 liter voor € 4,50', 1.5], ['1 liter voor € 1,25', 1.25], ['2 liter voor € 3', 1.5]],
        ]);
        const best = opties.reduce((a, b) => b[1] < a[1] ? b : a);
        return { soort, tekst: 'Welke aanbieding is het voordeligst?', ...keuze(best[0], opties.filter(o => o !== best).map(o => o[0])), uitleg: `Reken bij elke aanbieding uit wat 1 stuk, 1 kilo of 1 liter kost. ${opties.map(o => `${o[0]}: ${EU(o[1])} per stuk`).join('. ')}. De laagste prijs per stuk wint: ${best[0]}.` };
      }
    }
  },
};

/* ======================= DE KOEIENSTAL: klok, tijd en kalender ======================= */
function klokOpties(u, m, fijn) {
  const goed = klokWoorden(u, m);
  const f = [klokWoorden(u + 1, m), klokWoorden(u - 1, m)];
  if (m === 15) f.push(klokWoorden(u + 1, 45)); if (m === 45) f.push(klokWoorden(u - 1, 15));
  if (m % 5 === 0 && m !== 0) { f.unshift(klokWoorden(u, (60 - m) % 60 || 30)); }
  if (fijn) f.unshift(klokWoorden(u, (m + 30) % 60));
  if (m % 5 === 0 && m > 0) f.push(klokWoorden(m / 5, (u % 12) * 5)); // wijzers verwisseld
  return keuze(goed, f.filter(x => x !== goed));
}
const WEETJES = {
  'Hoeveel minuten is een half uur?': 'Een uur heeft 60 minuten. Een half uur is de helft: 30 minuten.',
  'Hoeveel minuten is een kwartier?': 'Een uur heeft 60 minuten. Een kwartier is een kwart daarvan: 15 minuten.',
  'Hoeveel minuten is een uur?': 'De grote wijzer gaat in een uur één keer rond. Dat zijn 60 minuten.',
  'Hoeveel dagen zitten er in een week?': 'Maandag, dinsdag, woensdag, donderdag, vrijdag, zaterdag en zondag: 7 dagen.',
  'Hoeveel uur zitten er in een dag?': 'Een dag en een nacht samen duren 24 uur. De kleine wijzer gaat twee keer rond.',
  'Hoeveel minuten is drie kwartier?': 'Een kwartier is 15 minuten. Drie kwartier is 3 × 15 = 45 minuten.',
  'Hoeveel minuten is anderhalf uur?': 'Een uur is 60 minuten, een half uur is 30 minuten. Samen 90 minuten.',
  'Hoeveel dagen zijn 2 weken?': 'Een week heeft 7 dagen. 2 × 7 = 14 dagen.',
  'Hoeveel maanden zitten er in een jaar?': 'Van januari tot en met december: 12 maanden.',
  'Hoeveel seconden is 1 minuut?': 'Een minuut heeft 60 seconden.',
  'Hoeveel minuten is 2 uur?': 'Een uur is 60 minuten. 2 × 60 = 120 minuten.',
  'Hoeveel dagen heeft een schrikkeljaar?': 'Een gewoon jaar heeft 365 dagen. In een schrikkeljaar heeft februari 29 dagen, dus 366.',
};
const TIJD = {
  naam: 'De koeienstal', klus: 'Stalklus', img: 'koeienstal', uitlegKort: 'Klok, tijd en kalender',
  soorten: [
    ['klok', 'klok', 'duur', 'omreken', 'kalender', 'later'],
    ['klok', 'digitaal', 'duur', 'kalender', 'later', 'omreken'],
    ['klok', 'digitaal', 'duur', 'omreken', 'kalender', 'later'],
    ['duur', 'rooster', 'omreken', 'later', 'digitaal', 'kalender'],
    ['rooster', 'snelheid', 'duur', 'kalender', 'omreken'],
    ['snelheid', 'rooster', 'duur', 'omreken', 'kalender'],
  ],
  maak(niv, soort) {
    switch (soort) {
      case 'klok': {
        const u = R(1, 12), m = niv === 0 ? K([0, 30, 15, 45, 30]) : K([5, 10, 20, 25, 35, 40, 50, 55, 15, 45]);
        return { soort, tekst: 'Hoe laat is het?', svg: klok(u, m), ...klokOpties(u, m, niv >= 1), uitleg: klokUitleg(u, m) };
      }
      case 'digitaal': {
        const u = R(13, 22), m = K([15, 30, 45, 20, 40, 10, 50, 35, 25]);
        if (Math.random() < .5) return { soort, tekst: `De digitale klok wijst ${dig(u, m)} aan. Hoe zeg je dat?`, ...keuze(klokWoorden(u, m), [klokWoorden(u + 1, m), klokWoorden(u, (60 - m) % 60), klokWoorden(u - 1, m)]), uitleg: `${dig(u, m)}: haal 12 van de uren af, dan heb je ${u - 12} uur 's middags of 's avonds. ${m} minuten erbij geeft ${klokWoorden(u, m)}.` };
        return { soort, tekst: `Het is ${klokWoorden(u, m)} in de middag. Wat staat er op een digitale klok?`, ...keuze(dig(u, m), [dig(u - 12, m), dig(m >= 20 ? u - 1 : u + 1, m), dig(u, (60 - m) % 60), dig(u + 1, m)]), uitleg: `In de middag tel je 12 bij het uur op. ${klokWoorden(u, m)} is dan ${dig(u, m)}.` };
      }
      case 'later': {
        if (niv <= 1) {
          const u = R(1, 11), m = K([0, 30, 15]), d = niv === 0 ? K([30, 60, 15]) : K([15, 45, 20, 10]);
          const [u2, m2] = plusMin(u, m, d);
          return { soort, tekst: `Het is ${klokWoorden(u, m)}. Hoe laat is het ${d === 60 ? 'over een uur' : d === 30 ? 'over een half uur' : d === 15 ? 'over een kwartier' : d === 45 ? 'over drie kwartier' : `over ${d} minuten`}?`, svg: klok(u, m), ...keuze(klokWoorden(u2, m2), [klokWoorden(u2 + 1, m2), klokWoorden(u2 - 1, m2), klokWoorden(u, (m + d + 30) % 60)].filter(Boolean)), uitleg: `Draai de grote wijzer ${d} minuten verder. ${d === 15 ? 'Een kwartier is 15 minuten.' : d === 30 ? 'Een half uur is 30 minuten.' : d === 45 ? 'Drie kwartier is 45 minuten.' : ''} Dan is het ${klokWoorden(u2, m2)}.` };
        }
        const u = R(8, 19), m = R(1, 11) * 5, d = R(5, 19) * 5 + (niv >= 3 ? 60 : 0);
        const [u2, m2] = plusMin(u, m, d);
        return { soort, tekst: `De film begint om ${dig(u, m)} en duurt ${duurTekst(d)}. Hoe laat is de film afgelopen?`, ...keuze(dig(u2, m2), [dig(u2 + 1, m2), dig(...plusMin(u2, m2, -10)), dig(...plusMin(u2, m2, 30))]), uitleg: `Tel eerst de hele uren erbij, dan de minuten. Ga je over de 60 minuten, dan komt er een uur bij. ${dig(u, m)} + ${duurTekst(d)} = ${dig(u2, m2)}.` };
      }
      case 'duur': {
        if (niv === 0) { const a = R(1, 6), b = a + R(2, 5); return { soort, tekst: `Koe ${K(DIEREN)} ligt van ${UUR[a]} uur tot ${UUR[b]} uur in de wei. Hoeveel uur is dat?`, ant: b - a, eenheid: 'uur', uitleg: `Tel de uren vanaf ${a} uur: ${Array.from({ length: b - a }, (_, i) => a + i + 1).join(', ')}. Dat zijn ${b - a} uur.` }; }
        const u = R(7, 17), m = niv === 1 ? R(0, 6) * 5 : R(6, 11) * 5, d = niv === 1 ? R(2, 6) * 5 : niv === 2 ? R(5, 11) * 5 : R(8, 30) * 5;
        const [u2, m2] = plusMin(u, m, d);
        if (niv >= 4) return { soort, tekst: `Boerin Lisa melkt van ${dig(u, m)} tot ${dig(...plusMin(u2, m2, 60))}. Hoe lang is dat?`, ...keuze(duurTekst(d + 60), [duurTekst(d + 120), duurTekst(d), duurTekst(d + 70)]), uitleg: duurUitleg(u, m, d + 60, true) };
        return { soort, tekst: `De melkmachine start om ${dig(u, m)} en stopt om ${dig(u2, m2)}. Hoeveel minuten draait hij?`, ant: d, eenheid: 'minuten', uitleg: duurUitleg(u, m, d) };
      }
      case 'omreken': {
        const opties = [
          [['Hoeveel minuten is een half uur?', 30], ['Hoeveel minuten is een kwartier?', 15], ['Hoeveel minuten is een uur?', 60], ['Hoeveel dagen zitten er in een week?', 7], ['Hoeveel uur zitten er in een dag?', 24]],
          [['Hoeveel minuten is drie kwartier?', 45], ['Hoeveel minuten is anderhalf uur?', 90], ['Hoeveel dagen zijn 2 weken?', 14], ['Hoeveel maanden zitten er in een jaar?', 12]],
          [[`Hoeveel minuten is 1 uur en ${K([10, 20, 25, 40])} minuten?`, null], ['Hoeveel seconden is 1 minuut?', 60], [`Hoeveel weken zijn ${K([21, 28, 35])} dagen?`, null], ['Hoeveel minuten is 2 uur?', 120]],
          [[`Hoeveel seconden is ${K([2, 3, 5])} minuten?`, null], [`Hoeveel minuten is ${K([2, 3])} uur en ${K([15, 30, 45])} minuten?`, null], ['Hoeveel dagen heeft een schrikkeljaar?', 366]],
          [[`Hoeveel minuten is ${K([2, 4, 6])} en een half uur?`, null], [`Hoeveel uur is ${K([2, 3, 5])} dagen?`, null], [`Hoeveel jaar is ${K([3, 5, 7])} eeuwen?`, null]],
          [[`Hoeveel seconden is ${K([1, 2])} uur?`, null], [`Hoeveel minuten is ${K([1, 2])} dag?`, null], [`Hoeveel dagen zijn ${K([3, 5])} weken en ${K([2, 4])} dagen?`, null]],
        ][niv];
        const [tekst, vast] = K(opties);
        const g = tekst.match(/\d+/g) || [];
        let ant = vast, u = '';
        if (ant == null) {
          if (/minuten is 1 uur en/.test(tekst)) { ant = 60 + +g[1]; u = `1 uur = 60 minuten. Plus ${g[1]} is ${ant}.`; }
          else if (/weken zijn \d+ dagen/.test(tekst)) { ant = +g[0] / 7; u = `Een week heeft 7 dagen. ${g[0]} : 7 = ${ant}.`; }
          else if (/seconden is \d+ minuten/.test(tekst)) { ant = +g[0] * 60; u = `1 minuut = 60 seconden. ${g[0]} × 60 = ${ant}.`; }
          else if (/minuten is \d+ uur en/.test(tekst)) { ant = +g[0] * 60 + +g[1]; u = `${g[0]} × 60 = ${+g[0] * 60}. Plus ${g[1]} is ${ant}.`; }
          else if (/en een half uur/.test(tekst)) { ant = +g[0] * 60 + 30; u = `${g[0]} uur = ${+g[0] * 60} minuten, plus 30 is ${ant}.`; }
          else if (/uur is \d+ dagen/.test(tekst)) { ant = +g[0] * 24; u = `Een dag heeft 24 uur. ${g[0]} × 24 = ${ant}.`; }
          else if (/eeuwen/.test(tekst)) { ant = +g[0] * 100; u = `Een eeuw is 100 jaar. ${g[0]} × 100 = ${ant}.`; }
          else if (/seconden is \d+ uur/.test(tekst)) { ant = +g[0] * 3600; u = `1 uur = 60 minuten = 60 × 60 = 3600 seconden. ${g[0]} × 3600 = ${ant}.`; }
          else if (/minuten is \d+ dag/.test(tekst)) { ant = +g[0] * 1440; u = `1 dag = 24 uur en 1 uur = 60 minuten. 24 × 60 = 1440. ${g[0]} × 1440 = ${ant}.`; }
          else if (/weken en/.test(tekst)) { ant = +g[0] * 7 + +g[1]; u = `${g[0]} × 7 = ${+g[0] * 7}. Plus ${g[1]} is ${ant}.`; }
        } else u = WEETJES[tekst] || `Het antwoord is ${ant}. Dit is een weetje om te onthouden.`;
        return { soort, tekst, ant, uitleg: u };
      }
      case 'kalender': {
        if (niv === 0) {
          if (Math.random() < .5) { const d = R(0, 6), n = R(2, 4); return { soort, tekst: `Vandaag is het ${DAGEN[d]}. Welke dag is het over ${n} dagen?`, ...keuze(DAGEN[(d + n) % 7], [DAGEN[(d + n + 1) % 7], DAGEN[(d + n + 6) % 7], DAGEN[(d + n + 2) % 7]]), uitleg: `Tel ${n} dagen verder vanaf ${DAGEN[d]}: ${Array.from({ length: n }, (_, i) => DAGEN[(d + i + 1) % 7]).join(', ')}.` }; }
          const m = R(0, 10); return { soort, tekst: `Welke maand komt na ${MAANDEN[m]}?`, ...keuze(MAANDEN[m + 1], [MAANDEN[(m + 2) % 12], MAANDEN[(m + 11) % 12], MAANDEN[(m + 3) % 12]]), uitleg: `De maanden op een rij: januari, februari, maart, april, mei, juni, juli, augustus, september, oktober, november, december. Na ${MAANDEN[m]} komt ${MAANDEN[m + 1]}.` };
        }
        if (niv === 1 && Math.random() < .5) { const m = K([3, 5, 8, 10, 0, 6, 1]); return { soort, tekst: `Hoeveel dagen heeft de maand ${MAANDEN[m]}${m === 1 ? ' (geen schrikkeljaar)' : ''}?`, ant: MDAGEN[m], uitleg: `Tel op je knokkels: een knokkel is 31 dagen, een kuiltje 30 dagen. Februari heeft 28 dagen, of 29 in een schrikkeljaar. ${MAANDEN[m]} heeft ${MDAGEN[m]} dagen.` }; }
        if (niv >= 4 && Math.random() < .5) { const j = R(11, 20) * 100 + R(1, 99); return { soort, tekst: `In welke eeuw valt het jaar ${j}?`, ant: Math.floor(j / 100) + 1, eenheid: 'e eeuw', uitleg: `De eerste eeuw is het jaar 1 tot en met 100. Het jaar ${j} valt na ${Math.floor(j / 100)} hele eeuwen, dus in de ${Math.floor(j / 100) + 1}e eeuw.` }; }
        const m = R(0, 11), dag = R(MDAGEN[m] - 8, MDAGEN[m] - 2), n = niv <= 2 ? 7 : K([10, 14, 12]);
        let d2 = dag + n, m2 = m; if (d2 > MDAGEN[m]) { d2 -= MDAGEN[m]; m2 = (m + 1) % 12; }
        const t = (d, mm) => `${d} ${MAANDEN[mm]}`;
        return { soort, tekst: `Het is ${t(dag, m)}. Welke datum is het ${n === 7 ? 'een week later' : `${n} dagen later`}?`, ...keuze(t(d2, m2), [t(d2 + 1 > 28 ? d2 - 1 : d2 + 1, m2), t(dag + n > 31 ? dag + n - 30 : dag + n, m), t(d2, m)].filter(x => x !== t(d2, m2))), uitleg: `${MAANDEN[m]} heeft ${MDAGEN[m]} dagen. Tel vanaf ${dag} door tot ${MDAGEN[m]}, dat zijn ${MDAGEN[m] - dag} dagen. Dan nog ${n - (MDAGEN[m] - dag)} dagen in ${MAANDEN[m2]}: ${t(d2, m2)}.` };
      }
      case 'rooster': {
        const haltes = ['Mistvallei', 'Molenweg', 'Dorpsplein', 'Station'];
        const u = R(7, 16), m = R(0, 5) * 5; const st = [0, R(3, 8), R(10, 16), R(20, 38)];
        const tijden = st.map(d => dig(...plusMin(u, m, d)));
        const a = niv >= 4 ? R(0, 1) : 0, b = 3;
        return { soort, tekst: `Dit is de dienstregeling van de bus. Hoeveel minuten rijdt de bus van ${haltes[a]} naar ${haltes[b]}?`, svg: tabel(['Halte', 'Vertrek'], haltes.map((h, i) => [h, tijden[i]])), ant: st[b] - st[a], eenheid: 'minuten', uitleg: `Zoek de tijden op: ${tijden[a]} en ${tijden[b]}. Het verschil is ${st[b] - st[a]} minuten.` };
      }
      case 'snelheid': {
        if (Math.random() < .5) { const v = K([20, 30, 40, 60]), t = K([[30, 'een half uur', 0.5], [15, 'een kwartier', 0.25], [90, 'anderhalf uur', 1.5], [120, '2 uur', 2]]); return { soort, tekst: `De tractor rijdt ${v} km per uur. Hoeveel km rijdt hij in ${t[1]}?`, ant: v * t[2], eenheid: 'km', uitleg: `In 1 uur ${v} km. In ${t[1]} is dat ${F(t[2])} × ${v} = ${F(v * t[2])} km.` }; }
        const v = K([12, 15, 20]), uren = R(2, 4);
        return { soort, tekst: `Finn fietst ${v} km per uur. Hoeveel uur doet hij over ${v * uren} km?`, ant: uren, eenheid: 'uur', uitleg: `Elk uur ${v} km. ${v * uren} : ${v} = ${uren} uur.` };
      }
    }
  },
};
function duurUitleg(u, m, d, inUren) {
  const [u2, m2] = plusMin(u, m, d);
  if (u2 === u) return `Tel van ${m} minuten naar ${m2} minuten: dat is ${d} minuten.`;
  const tot = 60 - m, heel = u2 - u - 1;
  let t = m === 0 ? '' : `Eerst ${tot} minuten tot ${dig(u + 1, 0)}. `;
  if (m === 0) t += `Van ${dig(u, 0)} tot ${dig(u2, 0)} is ${u2 - u} uur = ${(u2 - u) * 60} minuten. `;
  else if (heel > 0) t += `Dan ${heel} uur tot ${dig(u2, 0)}, dat is ${heel * 60} minuten. `;
  if (m2) t += `Dan nog ${m2} minuten. `;
  return t + `Samen ${inUren ? duurTekst(d) : d + ' minuten'}.`;
}
function klokUitleg(u, m) {
  if (m === 0) return `De grote wijzer staat recht omhoog op de 12. Dan is het een heel uur. De kleine wijzer wijst de ${u} aan: ${klokWoorden(u, m)}.`;
  if (m === 30) return `De grote wijzer staat onderaan op de 6: het is half. Half betekent: op weg naar het volgende uur. De kleine wijzer staat tussen de ${u} en de ${u % 12 + 1}, dus het is ${klokWoorden(u, m)}.`;
  if (m < 30) return `De grote wijzer staat op de ${m / 5}. Elk cijfer is 5 minuten, dus ${m} minuten na het hele uur. ${m >= 20 ? 'Vanaf 20 minuten zeg je: voor half. ' : ''}Het is ${klokWoorden(u, m)}.`;
  return `De grote wijzer staat op de ${m / 5}. Dat is ${m} minuten na het hele uur. ${m <= 40 ? 'Tussen half en kwart voor zeg je: over half. ' : 'Na kwart voor tel je af naar het volgende uur. '}Het is ${klokWoorden(u, m)}.`;
}

/* ======================= SILO EN MELKTANK: meten, wegen, grafieken, verhoudingen ======================= */
const METEN = {
  naam: 'Silo en melktank', klus: 'Meetklus', img: 'silo', uitlegKort: 'Meten, wegen en grafieken',
  soorten: [
    ['liniaal', 'maatbeker', 'weegschaal', 'eenheid', 'omreken', 'grafiek', 'omtrek'],
    ['liniaal', 'weegschaal', 'maatbeker', 'omreken', 'oppervlakte', 'omtrek', 'grafiek'],
    ['omreken', 'oppervlakte', 'omtrek', 'weegschaal', 'grafiek', 'maatbeker', 'liniaal'],
    ['omreken', 'oppervlakte', 'grafiek', 'verhouding', 'eenheid', 'omtrek'],
    ['verhouding', 'omreken', 'inhoud', 'grafiek', 'oppervlakte'],
    ['verhouding', 'inhoud', 'gemiddelde', 'omreken', 'grafiek'],
  ],
  maak(niv, soort) {
    switch (soort) {
      case 'liniaal': {
        if (niv <= 1) { const l = niv === 0 ? R(4, 12) : R(7, 25) / 2; return { soort, tekst: 'Hoe lang is het potlood?', svg: liniaal(0, l, 13), ant: l, eenheid: 'cm', uitleg: `Het potlood begint bij de 0. De punt komt bij ${F(l)}. ${l % 1 ? 'Het halve streepje zit precies tussen twee cijfers in. ' : ''}Het is ${F(l)} cm.` }; }
        if (niv === 2) { const a = R(1, 4), l = R(4, 8); return { soort, tekst: 'Hoe lang is het potlood?', svg: liniaal(a, a + l, 13), ant: l, eenheid: 'cm', uitleg: `Pas op: het potlood begint niet bij 0 maar bij ${a}. Het eindigt bij ${a + l}. ${a + l} − ${a} = ${l} cm.` }; }
        const a = R(1, 3), l = R(35, 85) / 10; return { soort, tekst: 'Hoeveel millimeter is het potlood lang?', svg: liniaal(a, a + l, 13, { mm: true }), ant: Math.round(l * 10), eenheid: 'mm', uitleg: `Het begint bij ${a} en eindigt bij ${F(a + l)}. Dat is ${F(l)} cm. 1 cm = 10 mm, dus ${Math.round(l * 10)} mm.` };
      }
      case 'maatbeker': {
        const cfg = [[5, 1, 'liter', 1, () => R(1, 4)], [1000, 100, 'ml', 200, () => R(1, 9) * 100], [2, 0.25, 'liter', 0.5, () => R(1, 7) / 4], [1, 0.1, 'liter', 0.5, () => R(1, 9) / 10]][Math.min(niv, 3)];
        const [max, stap, eh, lab, w] = cfg, v = w();
        return { soort, tekst: 'Hoeveel melk zit er in de maatbeker?', svg: maatbeker(max, stap, v, eh, lab), ant: v, eenheid: eh, uitleg: `Kijk eerst hoeveel elk streepje is: ${F(stap)} ${eh}. Tel dan de streepjes tot de bovenkant van de melk. Het is ${F(v)} ${eh}.` };
      }
      case 'weegschaal': {
        const cfg = [[10, 1, 'kg', 2, () => R(1, 9)], [1000, 100, 'gram', 200, () => R(1, 9) * 100], [5, 0.5, 'kg', 1, () => R(1, 9) / 2], [1000, 50, 'gram', 200, () => R(1, 19) * 50]][Math.min(niv, 3)];
        const [max, stap, eh, lab, w] = cfg, v = w();
        return { soort, tekst: 'Hoe zwaar is de zak graan?', svg: weegschaal(max, stap, v, eh, lab), ant: v, eenheid: eh, uitleg: `Elk klein streepje is ${F(stap)} ${eh}. De wijzer staat bij ${F(v)} ${eh}.` };
      }
      case 'eenheid': {
        const set = K([
          ['Een koe weegt ongeveer 600 ...', 'kilogram', ['gram', 'ton', 'liter']],
          ['De staldeur is ongeveer 2 ... hoog.', 'meter', ['centimeter', 'kilometer', 'millimeter']],
          ['In een emmer past ongeveer 10 ...', 'liter', ['milliliter', 'kilogram', 'meter']],
          ['Een ei weegt ongeveer 60 ...', 'gram', ['kilogram', 'liter', 'centimeter']],
          ['Van de boerderij naar het dorp is het 3 ...', 'kilometer', ['meter', 'centimeter', 'liter']],
          ['Een theelepel medicijn is 5 ...', 'milliliter', ['liter', 'gram', 'deciliter']],
        ]);
        return { soort, tekst: 'Welk woord past op de puntjes?', som: set[0], ...keuze(set[1], set[2]), uitleg: `Denk aan iets wat je kent. ${set[0].replace('...', set[1])}${set[0].endsWith('.') ? '' : '.'}` };
      }
      case 'omreken': {
        const opties = [
          [() => { const m = R(2, 9); return [`${m} meter = □ centimeter`, m * 100, `1 meter = 100 centimeter. ${m} × 100 = ${m * 100}.`]; }, () => { const k = R(2, 6); return [`${k} kilogram = □ gram`, k * 1000, `1 kilogram = 1000 gram. ${k} × 1000 = ${k * 1000}.`]; }, () => [`een halve liter = □ milliliter`, 500, `1 liter = 1000 milliliter. De helft is 500.`]],
          [() => { const k = R(2, 9); return [`${k} kilometer = □ meter`, k * 1000, `1 kilometer = 1000 meter. ${k} × 1000 = ${k * 1000}.`]; }, () => [`een halve kilo = □ gram`, 500, `1 kilo = 1000 gram. De helft is 500 gram.`], () => { const l = R(2, 5); return [`${l} liter = □ deciliter`, l * 10, `1 liter = 10 deciliter. ${l} × 10 = ${l * 10}.`]; }],
          [() => { const m = R(11, 49) / 10 + 0; return [`${F(m)} meter = □ centimeter`, Math.round(m * 100), `1 meter = 100 cm. ${F(m)} × 100 = ${Math.round(m * 100)}.`]; }, () => { const g = R(11, 49) * 100; return [`${g} gram = □ kilogram`, g / 1000, `1000 gram = 1 kilogram. ${g} gram is ${F(g / 1000)} kilogram.`]; }, () => { const c = R(120, 480); return [`${c} centimeter = □ meter`, c / 100, `100 cm = 1 meter. ${c} cm is ${F(c / 100)} meter.`]; }],
          [() => { const d = R(3, 25); return [`${d} deciliter = □ milliliter`, d * 100, `1 deciliter = 100 milliliter. ${d} × 100 = ${d * 100}.`]; }, () => { const m = R(12, 95) * 10; return [`${m} meter = □ kilometer`, m / 1000, `1000 meter = 1 kilometer. ${m} m is ${F(m / 1000)} km.`]; }, () => { const c = R(2, 9); return [`${c} centiliter = □ milliliter`, c * 10, `1 cl = 10 ml. ${c} × 10 = ${c * 10}.`]; }],
          [() => { const l = K([0.75, 0.25, 1.5, 2.25]); return [`${F(l)} liter = □ milliliter`, l * 1000, `1 liter = 1000 ml. ${F(l)} × 1000 = ${l * 1000}.`]; }, () => { const t = R(2, 9); return [`${t} ton = □ kilogram`, t * 1000, `1 ton = 1000 kg. ${t} × 1000 = ${t * 1000}.`]; }, () => { const mm = R(25, 95) * 10; return [`${mm} millimeter = □ centimeter`, mm / 10, `10 mm = 1 cm. ${mm} : 10 = ${mm / 10}.`]; }],
          [() => { const d = R(2, 9); return [`${d} dm³ = □ liter`, d, `1 dm³ is precies 1 liter. Dus ${d} dm³ = ${d} liter.`]; }, () => { const m = R(2, 6); return [`${m} m² = □ dm²`, m * 100, `1 m² is 10 dm bij 10 dm = 100 dm². ${m} × 100 = ${m * 100}.`]; }, () => { const g = K([750, 1250, 1500, 1750, 2250, 2500]); return [`${g} gram = □ kilogram`, g / 1000, `1000 gram = 1 kg. ${g} gram is ${F(g / 1000)} kg.`]; }],
        ][niv];
        const [som, ant, uitleg] = K(opties)();
        return { soort, som, ant, uitleg };
      }
      case 'omtrek': {
        let rh; if (niv <= 1) { const b = R(3, 7), h = R(2, 4); rh = [[1, 1, b, h]]; } else { const b = R(4, 7), h = R(3, 5); rh = [[1, 1, b, h], [1 + b, 1 + h - 2, R(2, 3), 2]]; }
        const f = hokjes(rh);
        return { soort, tekst: 'Elk hokje is 1 bij 1 cm. Hoe lang is de omtrek van de groene figuur?', svg: f.svg, ant: f.omtrek, eenheid: 'cm', uitleg: `De omtrek is de lengte van de rand helemaal rond. Tel alle zijkantjes van de hokjes aan de buitenrand: ${f.omtrek} cm.` };
      }
      case 'oppervlakte': {
        if (niv <= 2) { const b = R(3, 8), h = R(2, 5); let rh = [[1, 1, b, h]]; if (niv === 2) rh.push([1 + b, 1, 2, R(1, h - 1)]); const f = hokjes(rh);
          return { soort, tekst: 'Elk hokje is 1 cm². Hoe groot is de oppervlakte van de groene figuur?', svg: f.svg, ant: f.opp, eenheid: 'cm²', uitleg: `Tel de hokjes. Bij een rechthoek kan het sneller: aantal rijen × hokjes per rij. Samen ${f.opp} cm².` }; }
        const l = R(4, 15), b = R(3, 9);
        return { soort, tekst: `De moestuin is ${l} meter lang en ${b} meter breed. Hoe groot is de oppervlakte?`, ant: l * b, eenheid: 'm²', uitleg: `Oppervlakte van een rechthoek: lengte × breedte = ${l} × ${b} = ${l * b} m².` };
      }
      case 'grafiek': {
        const stap = [2, 5, 10, 10, 25, 50][niv], namen = schud(DIEREN).slice(0, 4);
        const w = namen.map(() => R(1, 8) * stap / (niv >= 2 ? 2 : 1)).map(v => niv === 0 ? Math.round(v / 2) * 2 || 2 : v);
        const max = Math.ceil(Math.max(...w) / stap) * stap + stap;
        const svg = staafgrafiek(namen, w, stap, max, 'liter melk');
        if (niv === 0 || Math.random() < .4) { const i = R(0, 3); return { soort, tekst: `Hoeveel liter melk gaf ${namen[i]}?`, svg, ant: w[i], eenheid: 'liter', uitleg: `Ga vanaf de bovenkant van de staaf van ${namen[i]} recht naar links. Elk lijntje is ${stap} liter.${w[i] % stap ? ' De staaf stopt precies tussen twee lijnen in, dus de helft van een stap.' : ''} Het is ${F(w[i])} liter.` }; }
        let i = 0, j = 1; while (w[i] === w[j]) { j = (j + 1) % 4; if (j === i) break; }
        const a = Math.max(w[i], w[j]), b = Math.min(w[i], w[j]), na = w[i] >= w[j] ? namen[i] : namen[j], nb = w[i] >= w[j] ? namen[j] : namen[i];
        if (a === b) return METEN.maak(0, 'grafiek');
        return { soort, tekst: `Hoeveel liter gaf ${na} meer dan ${nb}?`, svg, ant: a - b, eenheid: 'liter', uitleg: `Lees beide staven af: ${na} ${F(a)} liter en ${nb} ${F(b)} liter. Het verschil is ${F(a)} − ${F(b)} = ${F(a - b)} liter.` };
      }
      case 'verhouding': {
        if (Math.random() < .5) { const p = K([2, 4]), g = K([100, 150, 200, 250]), q = p * K([2, 3]) + (niv >= 5 ? p / 2 : 0); return { soort, tekst: `Voor ${p} pannenkoeken heb je ${g} gram meel nodig. Hoeveel gram meel heb je nodig voor ${q} pannenkoeken?`, ant: g * q / p, eenheid: 'gram', uitleg: `Maak een tabel. ${p} pannenkoeken: ${g} gram. ${q} is ${F(q / p)} keer zoveel, dus ${F(q / p)} × ${g} = ${F(g * q / p)} gram.` }; }
        const s = K([100, 200, 500, 1000]), cm = R(2, 9);
        return { soort, tekst: `Op de kaart van de vallei is 1 cm in het echt ${s} meter. De boerderij en de molen liggen ${cm} cm uit elkaar. Hoeveel meter is dat in het echt?`, ant: s * cm, eenheid: 'meter', uitleg: `Elke cm is ${s} meter. ${cm} × ${s} = ${s * cm} meter.` };
      }
      case 'inhoud': {
        const l = R(2, 6), b = R(2, 5), h = R(2, 4);
        if (niv >= 5 && Math.random() < .5) { const L = K([10, 20, 30]), B = K([10, 20]), H = K([10, 20, 30]); return { soort, tekst: `Een voerbak is ${L} cm lang, ${B} cm breed en ${H} cm hoog. Hoeveel liter past erin?`, ant: L * B * H / 1000, eenheid: 'liter', uitleg: `Inhoud = lengte × breedte × hoogte = ${L} × ${B} × ${H} = ${L * B * H} cm³. 1000 cm³ = 1 liter, dus ${F(L * B * H / 1000)} liter.` }; }
        return { soort, tekst: `Een doos is ${l} cm lang, ${b} cm breed en ${h} cm hoog. Hoeveel blokjes van 1 cm³ passen erin?`, ant: l * b * h, eenheid: 'blokjes', uitleg: `Eén laag: ${l} × ${b} = ${l * b} blokjes. Er zijn ${h} lagen: ${l * b} × ${h} = ${l * b * h}.` };
      }
      case 'gemiddelde': {
        const n = K([3, 4]), gem = R(4, 12); const l = []; let som = 0; for (let k = 0; k < n - 1; k++) { const v = gem + R(-3, 3); l.push(v); som += v; } l.push(gem * n - som);
        if (l[n - 1] <= 0) return METEN.maak(niv, 'verhouding');
        return { soort, tekst: `Kees de ekster vond ${n} dagen lang knopen: ${l.join(', ')}. Hoeveel is dat gemiddeld per dag?`, ant: gem, eenheid: 'knopen', uitleg: `Tel alles op: ${l.join(' + ')} = ${gem * n}. Deel door het aantal dagen: ${gem * n} : ${n} = ${gem}.` };
      }
    }
  },
};

window.MV_REKEN = { getallen: GETALLEN, geld: GELD, tijd: TIJD, meten: METEN };
window.MV_HULP = { F, E, G, S, INKT, getallenlijn, klok, staafgrafiek, tabel, dig, klokWoorden, plusMin, geldTekening, bedragMunten };
})();
