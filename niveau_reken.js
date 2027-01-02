/* De Mistvallei: rekenen ingedeeld volgens de niveaumatrix (versie 6, 2 januari 2027). Deel 1: akker, marktkraam en koeienstal.
   Niveaus: -1 = E4, 0 = M5, 1 = E5, 2 = M6, 3 = E6, 4 = M7, 5 = E7. E4 staat onder M5, zodat de opgeslagen niveaus blijven kloppen.
   Elke soort maakt steeds nieuwe getallen. Soorten die hier niet staan, komen uit reken.js en meetkunde.js. */
(function () {
'use strict';
const H = window.MV_HULP, { F, E, G, S, INKT, dig, plusMin, klokWoorden } = H, REK = window.MV_REKEN;
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), K = l => l[Math.floor(Math.random() * l.length)], W = p => Math.random() < p;
const rnd = x => Math.round(x * 1000) / 1000, N = n => Number.isInteger(rnd(n)) ? G(rnd(n)) : F(n), EU = n => '€ ' + E(n);
const schud = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kz = (goed, fout) => ({ ant: goed, keuzes: schud([goed, ...[...new Set(fout)].filter(x => x !== goed && x != null).slice(0, 3)]) });
const kn = (goed, fout, t = N) => kz(t(goed), fout.filter(x => x > 0 && rnd(x) !== rnd(goed)).map(t));
const hoofd = s => s.charAt(0).toUpperCase() + s.slice(1);
const WIE = ['Fatma', 'Mees', 'Opa Sjors', 'Noor', 'Jip', 'Boerin Lisa', 'Saar'], DINGEN = ['appels', 'peren', 'eieren', 'knikkers', 'stickers', 'schelpen', 'noten', 'kastanjes', 'kralen', 'koekjes'];
const oud = {}; Object.keys(REK).forEach(o => { const m = REK[o].maak; oud[o] = (n, s) => m(n, s); });
const breuk = b => { const [t, n] = b.split('/'); return t / n; };

/* ---------- uitleg in sprongen ---------- */
function delen(b) { const l = []; let r = Math.round(b * 1000); for (let p = 1e8; p >= 1; p /= 10) { const q = Math.floor(r / p); if (q) { l.push(q * p / 1000); r -= q * p; } } return l; }
const plek = d => { let p = 1e8; const r = Math.round(d * 1000); while (p > r) p /= 10; return p / 1000; };
function uPlus(a, b) {
  const l = delen(b), s = rnd(a + b);
  if (l.length === 1) { const p = plek(b) * 10, t = rnd(Math.ceil(rnd(a / p)) * p), d = rnd(t - a); return d > 0 && d < b ? `Spring eerst naar een rond getal: ${N(a)} + ${N(d)} = ${N(t)}. Dan nog ${N(rnd(b - d))} erbij: ${N(s)}.` : `${N(a)} + ${N(b)} = ${N(s)}. Kijk goed op welke plek het cijfer verandert.`; }
  let t = a, u = `Tel ${N(b)} erbij in stappen. `; l.forEach((d, i) => { u += `${i ? 'Dan ' : ''}${N(t)} + ${N(d)} = ${N(t + d)}. `; t = rnd(t + d); }); return u.trim();
}
function uMin(a, b) {
  const v = rnd(a - b), l = delen(b);
  if (v <= b * .12 || (v < 10 && b > 50)) return `Deze getallen liggen dicht bij elkaar. Tel daarom door van ${N(b)} tot ${N(a)}. Dat is ${N(v)}. Controle: ${N(b)} + ${N(v)} = ${N(a)}.`;
  if (l.length === 1) { const p = plek(b) * 10, t = rnd(Math.floor(rnd(a / p)) * p), d = rnd(a - t); return d > 0 && d < b ? `Spring eerst terug naar een rond getal: ${N(a)} − ${N(d)} = ${N(t)}. Dan nog ${N(rnd(b - d))} eraf: ${N(v)}.` : `${N(a)} − ${N(b)} = ${N(v)}. Kijk goed op welke plek het cijfer verandert.`; }
  let t = a, u = `Haal ${N(b)} eraf in stappen. `; l.forEach((d, i) => { u += `${i ? 'Dan ' : ''}${N(t)} − ${N(d)} = ${N(t - d)}. `; t = rnd(t - d); }); return u.trim();
}
function uKol(a, b, s) { // uitleg per kolom
  const nm = ['eenheden', 'tientallen', 'honderdtallen', 'duizendtallen', 'tienduizendtallen'], A = [...String(a)].reverse().map(Number), B = [...String(b)].reverse().map(Number); let o = 0, u = 'Begin rechts. ';
  A.forEach((x, i) => {
    const y = B[i] || 0; if (i >= B.length && !o) return;
    if (s > 0) { const t = x + y + o; u += `${hoofd(nm[i])}: ${x} + ${y}${o ? ' + 1' : ''} = ${t}${t > 9 ? `, schrijf ${t % 10} op en onthoud 1` : ''}. `; o = t > 9 ? 1 : 0; }
    else { let v = x - o; const leen = v < y; if (leen) v += 10; u += `${hoofd(nm[i])}: ${leen ? `dat kan niet, dus leen 1 bij de ${nm[i + 1]}. ` : ''}${v} − ${y} = ${v - y}. `; o = leen ? 1 : 0; }
  });
  return u + `Het antwoord is ${s > 0 ? a + b : a - b}.`;
}

/* ---------- tekeningen ---------- */
const M = 'text-anchor="middle"';
function strook(n, k) { const w = 420, b = w / n; let s = ''; for (let i = 0; i < n; i++) s += `<rect x="${2 + i * b}" y="4" width="${b}" height="56" fill="${i < k ? '#f5a54a' : '#fffdf6'}" stroke="${INKT}" stroke-width="2.5"/>`; return S(w + 4, 64, s, `strook met ${n} gelijke delen, ${k} gekleurd`); }
function taart(n, k, br = 180) {
  const P = i => { const a = (i / n * 360 - 90) * Math.PI / 180; return `${(90 + 80 * Math.cos(a)).toFixed(1)} ${(90 + 80 * Math.sin(a)).toFixed(1)}`; }; let s = '';
  for (let i = 0; i < n; i++) s += `<path d="M90 90L${P(i)}A80 80 0 0 1 ${P(i + 1)}Z" fill="${i < k ? '#f5a54a' : '#fffdf6'}" stroke="${INKT}" stroke-width="2.5" stroke-linejoin="round"/>`;
  return S(180, 180, s, `cirkel met ${n} gelijke delen, ${k} gekleurd`).replace('width="180"', `width="${br}"`);
}
function cijferbord(a, op, b, kop, geld) { // onder elkaar
  const t = [a, b].map(x => geld ? x.toFixed(2).replace('.', ',') : String(x)), n = Math.max(t[0].length, t[1].length), z = 34, w = (n + 1.4) * z + 8, X = i => w - 22 - i * z; let s = '', y = 30;
  if (kop) { for (let i = 0; i < n; i++) s += `<text x="${X(i)}" y="18" ${M} font-size="15" font-weight="700" fill="#8a6b45">${['E', 'T', 'H', 'D', 'TD'][i]}</text>`; y = 48; }
  t.forEach((x, r) => [...x].reverse().forEach((c, i) => { s += `<text x="${X(i)}" y="${y + r * 36}" ${M} font-size="28" font-weight="700" fill="${INKT}">${c}</text>`; }));
  s += `<text x="18" y="${y + 36}" ${M} font-size="28" font-weight="700" fill="#c46a12">${op}</text><line x1="6" y1="${y + 48}" x2="${w - 2}" y2="${y + 48}" stroke="${INKT}" stroke-width="3"/>`;
  return S(w, y + 54, s, `${t[0]} ${op} ${t[1]} onder elkaar`);
}
const thermometer = t => H.getallenlijn(-10, 10, 1, [-10, 0, 10], t).replace('>-10<', '>−10<').replace('getallenlijn', 'thermometer');

/* ======================= PLUS EN MIN: uit het hoofd ======================= */
const naar10 = () => { const e = R(3, 9); return [e, R(11 - e, 9)]; };
const PLUS = {
  '-1': [() => { const a = R(1, 9) * 10 + R(1, 9); return [a, 10 - a % 10]; }, () => { const [e, b] = naar10(); return [R(1, 8) * 10 + e, b]; }, () => { const a = R(11, 69); return [a, R(1, Math.floor((99 - a) / 10)) * 10]; }, () => { const t = R(1, 5), e = R(1, 5); return [t * 10 + e, R(1, 8 - t) * 10 + R(1, 9 - e)]; }],
  0: [() => { const [e, b] = naar10(); return [R(3, 9) * 10 + e, b]; }, () => { const a = R(15, 68); return [a, R(12, 99 - a)]; }, () => [R(11, 49) * 10 + R(1, 9), R(2, 5) * 10], () => [R(6, 19) * 10, R(3, 9) * 10], () => [R(1, 6) * 100 + R(1, 9) * 10, R(1, 3) * 100]],
  1: [() => [R(41, 98), R(41, 98)], () => [R(12, 88) * 10, R(4, 11) * 10], () => [R(103, 689), R(1, 3) * 100 + R(0, 9)], () => [R(2, 7) * 100 - R(1, 3), R(24, 88)], () => [R(120, 680), R(25, 99)], () => [K([150, 250, 350, 450]), K([150, 250, 175, 75])]],
  2: [() => [R(32, 89) * 10, R(32, 89) * 10], () => [R(1101, 4899), R(2, 9) * 100], () => [1000 * R(1, 4) - K([1, 2, 5, 10, 25]), R(3, 90)], () => [R(5, 9) * 100, R(5, 19) * 100], () => [R(1, 6) * 1000 + R(1, 9) * 10, R(2, 9) * 100]],
  3: [() => { const a = R(7, 60) * 25; return [a, a]; }, () => [R(110, 890) * 10, R(11, 49) * 10], () => { const d = R(1, 7), h = R(1, 9); return [d * 1000 + h * 100, 1000 - h * 100 + R(0, 2) * 1000]; }, () => [R(2, 8) * 1000 - K([1, 2, 5, 10]), R(12, 60) * 10], () => [R(1200, 8800), R(2, 9) * 1000]],
  4: [() => [R(6, 69) * 1000, R(3, 28) * 1000], () => [R(12, 98) / 10, R(12, 89) / 10], () => { const a = R(5, 60) / 4; return [a, a]; }, () => { const h = R(1, 9), d = R(1, 9); return [h + d / 10, (10 - d) / 10]; }, () => [R(11, 79) * 100, R(11, 79) * 100], () => [R(105, 899) / 100, K([.5, .25, 1.5, 2.25, 1.75])]],
  5: [() => [R(12, 98) / 10, R(105, 499) / 100], () => [K([10000, 5000, 30000, 20000, 8000]) - R(2, 5), R(6, 9)], () => [R(105, 399) / 10, R(11, 975) / 100], () => [R(12, 480) * 100, R(12, 90) * 50], () => [R(2, 30), R(105, 995) / 100], () => { const a = R(9, 80) / 4; return [a, a]; }],
};
const MIN = {
  '-1': [() => [R(3, 10) * 10, R(2, 9)], () => { const e = R(1, 7); return [R(2, 9) * 10 + e, R(e + 1, 9)]; }, () => { const a = R(31, 99); return [a, R(1, Math.floor(a / 10) - 1) * 10]; }, () => { const a = R(21, 89); return [a, a - R(2, 6)]; }],
  0: [() => { const e = R(1, 7); return [R(3, 9) * 10 + e, R(e + 1, 9)]; }, () => { const a = R(41, 99); return [a, R(12, a - 10)]; }, () => [R(13, 89) * 10 + R(1, 9), R(2, 9) * 10], () => [R(11, 18) * 10, R(3, 9) * 10], () => [R(4, 9) * 100 + R(1, 9) * 10, R(1, 3) * 100]],
  1: [() => [R(4, 9) * 100 + R(2, 8), R(1, 3) * 100 + R(1, 9)], () => [R(41, 95) * 10, R(5, 19) * 10], () => { const a = R(200, 900); return [a, a - R(2, 15)]; }, () => [R(300, 950), R(1, 2) * 100 - R(1, 2)], () => [R(105, 190), R(21, 96)], () => [R(3, 9) * 100, R(11, 99)]],
  2: [() => { const d = R(1, 5) * 1000; return [d, d - R(8, 95)]; }, () => [R(1501, 5899), R(2, 4) * 100], () => [R(101, 190) * 10, R(32, 89) * 10], () => { const a = R(1, 5) * 1000 + R(2, 30); return [a, a - R(35, 60)]; }, () => [R(15, 60) * 100, R(3, 14) * 100]],
  3: [() => { const a = R(200, 9800); return [a, a - R(2, 12)]; }, () => [R(210, 890) * 10, R(11, 90) * 10], () => { const a = R(3, 9) * 1000; return [a, a - R(3, 45) * 10]; }, () => { const b = R(7, 60) * 25; return [2 * b, b]; }, () => [R(3100, 9800), R(1, 2) * 1000]],
  4: [() => { const b = R(3, 28); return [(b + R(3, 60)) * 1000, b * 1000]; }, () => { const b = R(11, 79) / 10; return [rnd(b + R(3, 60) / 10), b]; }, () => [R(3, 20), R(1, 19) / 10], () => { const b = R(5, 40); return [(b + R(5, 60)) / 4, b / 4]; }, () => [R(41, 99) * 100, R(5, 39) * 100]],
  5: [() => [R(110, 399) / 10, R(105, 995) / 100], () => { const a = K([10000, 20000, 5000, 30000]) + R(1, 6); return [a, a - R(7, 14)]; }, () => [R(4, 30), R(105, 375) / 100], () => [R(210, 890) * 100, R(3, 190) * 100], () => { const b = R(105, 795) / 100; return [rnd(b + R(3, 60) / 10), b]; }],
};

/* ======================= AKKER ======================= */
const NG = {
  plus(n) { const [a, b] = K(PLUS[n])().map(rnd); return { som: `${N(a)} + ${N(b)} =`, ant: rnd(a + b), uitleg: uPlus(a, b) }; },
  min(n) { const [a, b] = K(MIN[n])().map(rnd); return { som: `${N(a)} − ${N(b)} =`, ant: rnd(a - b), uitleg: uMin(a, b) }; },
  ontbreekt(n) {
    const t = n < 0 ? R(2, 10) * 10 : n === 0 ? 100 : n === 1 ? K([200, 300, 500, 1000]) : R(1, 9) * 1000, a = t - (n < 0 ? R(1, 9) : n === 0 ? R(3, 79) : n === 1 ? R(2, 19) * 5 : R(4, 95) * K([1, 10]));
    return { som: `${G(a)} + □ = ${G(t)}`, ant: t - a, uitleg: `Spring van ${G(a)} eerst naar een rond getal en dan verder naar ${G(t)}. Samen is dat ${t - a}. Controle: ${G(a)} + ${t - a} = ${G(t)}.` };
  },
  sprong(n) { // tussenstappen
    if (n < 0) { const [e, b] = naar10(), a = R(1, 8) * 10 + e, t = a - e + 10, d = 10 - e, r = b - d; return W(.5) ? { tekst: `Je rekent ${a} + ${b} uit in twee stappen. Eerst ga je naar ${t}. Hoeveel moet er dan nog bij?`, som: `${a} + ${d} = ${t}, dan ${t} + □`, ant: r, uitleg: `Er moet ${b} bij. Je hebt al ${d} gedaan. ${b} − ${d} = ${r}. Zo kom je op ${a + b}.` } : { tekst: `Spring eerst naar ${t} en dan verder.`, som: `${a} + ${d} + ${r} =`, ant: a + b, uitleg: `${a} + ${d} = ${t}. Dan nog ${r} erbij is ${a + b}. Zo reken je ${a} + ${b} uit.` }; }
    if (n === 0) { const a = R(11, 69) * 10 + R(1, 9), d = R(2, 5) * 10, e = R(2, 8); return { tekst: `Je springt op de getallenlijn van ${a} eerst ${d} verder en dan nog ${e}. Waar kom je uit?`, som: `${a} + ${d} + ${e} =`, ant: a + d + e, uitleg: `${a} + ${d} = ${a + d}. Dan ${a + d} + ${e} = ${a + d + e}.` }; }
    const a = R(1, 4) * 100, b = R(1, 8) * 10, c = R(1, 4) * 100, d = R(1, 8) * 10;
    return { tekst: 'Splits in honderdtallen en tientallen.', som: `${a + b} + ${c + d} = ${a + c} + □`, ant: b + d, uitleg: `De honderdtallen samen: ${a} + ${c} = ${a + c}. De tientallen samen: ${b} + ${d} = ${b + d}. Het antwoord van de hele som is ${a + b + c + d}.` };
  },
  afronden(n) {
    if (n < 0) { let g; do { g = R(11, 99); } while (g % 5 === 0); const l = Math.floor(g / 10) * 10, a = g % 10 < 5 ? l : l + 10; return { tekst: `Kijk waar ${g} staat. Bij welk tiental ligt ${g} het dichtst?`, svg: H.getallenlijn(l, l + 10, 1, [l, l + 10], g), ...kz(String(a), [String(a === l ? l + 10 : l)]), uitleg: `Van ${l} naar ${g} is ${g - l}. Van ${g} naar ${l + 10} is ${l + 10 - g}. ${g} ligt dus het dichtst bij ${a}.` }; }
    if (n >= 4) { // met duizendsten als heel getal rekenen, dan gaat afronden nooit mis
      const d = n === 4 ? 1 : R(0, 2), stap = [1000, 100, 10][d], v = d === 2 ? R(1, 9) * 1000 + R(1, 99) * 10 + R(1, 9) : R(0, 48) * 1000 + R(1, 9) * 100 + R(1, 9) * 10, g = v / 1000, c = Math.floor(v % stap / (stap / 10)), a = Math.round(v / stap) * stap, tx = x => (x / 1000).toFixed(d).replace('.', ',');
      const u = `Het eerste cijfer dat wegvalt is een ${c}. Bij 5 of hoger ga je naar boven, anders naar beneden. Dus ${tx(a)}.`, k = kz(tx(a), [a + stap, a - stap, a + 2 * stap].filter(x => x >= 0).map(tx));
      return d === 2 ? { tekst: `Een plank is ${F(g)} meter lang. Rond af op hele centimeters. Hoeveel meter is dat?`, ...k, uitleg: `Hele centimeters zijn twee cijfers achter de komma. ${u}` } : { tekst: `Rond ${F(g)} af op ${['een heel getal', 'één decimaal'][d]}.`, ...k, uitleg: u };
    }
    const naam = { 10: 'tientallen', 100: 'honderdtallen', 1000: 'duizendtallen' }, op = [10, K([10, 100]), K([10, 100, 1000]), K([100, 1000, 1000])][n]; let g; do { g = R([11, op + 11, op + 11, 10000][n], [99, 999, 9999, 99999][n]); } while (g % op === 0 || (n === 0 && g % 10 === 5));
    const l = Math.floor(g / op) * op, a = g - l >= op / 2 ? l + op : l, c = Math.floor((g % op) / (op / 10)), v = { tekst: `Rond ${G(g)} af op ${naam[op]}.`, ...kz(G(a), [a === l ? l + op : l, a + (a === l ? 2 : 1) * op, a - op].filter(x => x > 0 && x !== a).map(G)), uitleg: `${G(g)} ligt tussen ${G(l)} en ${G(l + op)}. Het cijfer rechts van de ${naam[op]} is een ${c}. ${c >= 5 ? 'Bij 5 of hoger ga je naar boven' : 'Dat is lager dan 5, dus naar beneden'}: ${G(a)}.` };
    if (n === 0) v.svg = H.getallenlijn(l, l + 10, 1, [l, l + 10], g); return v;
  },
  rondop() { // naar boven of naar beneden, door de situatie
    const p = K([4, 6, 7, 8, 12]), q = R(2, 9), r = R(1, p - 1), t = p * q + r, op = W(.6), [a, b] = op ? K([[`${t} mensen gaan op reis. In een busje passen er ${p}.`, 'Hoeveel busjes zijn er nodig?'], [`${t} eieren moeten in dozen. In een doos passen er ${p}.`, 'Hoeveel dozen zijn er nodig om alle eieren in te pakken?'], [`${t} kinderen gaan varen. In een boot passen er ${p}.`, 'Hoeveel boten zijn er nodig?'], [`Een boek heeft ${t} bladzijden. Je leest er ${p} per dag.`, 'Na hoeveel dagen is het boek uit?']]) : K([[`${t} appels gaan in zakken van ${p}.`, 'Hoeveel volle zakken kun je maken?'], [`Je hebt ${t} meter touw. Voor één hek is ${p} meter nodig.`, 'Hoeveel hekken kun je vastmaken?'], [`${t} bloemen staan klaar. In een boeket zitten er ${p}.`, 'Hoeveel hele boeketten kun je maken?'], [`Je hebt € ${t}. Een kaartje kost € ${p}.`, 'Hoeveel kaartjes kun je kopen?']]);
    return { tekst: `${a} ${b}`, ant: op ? q + 1 : q, uitleg: `${q} × ${p} = ${q * p}. Er blijft ${r} over. ${op ? `Die rest telt ook mee, dus je rondt naar boven af: ${q + 1}.` : `Dat is niet genoeg voor nog een hele, dus je rondt naar beneden af: ${q}.`}` };
  },
  schatten(n) {
    const vr = (a, o, b) => `Je hoeft niet precies te rekenen. Ongeveer hoeveel is ${a} ${o} ${b}?`;
    if (n <= 1) {
      const s = n < 0 ? 10 : 100, A = R(1, n === 1 ? 5 : 4) * s, B = R(1, n === 1 ? 5 : 4) * s, d = n < 0 ? K([-2, -1, 1, 2]) : K([-3, -2, 2, 3]), e = n < 0 ? K([-1, 1, 2]) : K([-4, -2, 1, 3]), t = A + B, k = R(0, 2);
      if (n === 1 && k === 0) { const p = K([5, 10, 20]), m = R(3, 6); return { tekst: `${m} ${K(['boeken', 'kaarten', 'planten', 'spelletjes'])} kosten elk bijna € ${p}. Ongeveer hoeveel betaal je samen?`, ...kz(EU(m * p), [EU(m * p + p * 2), EU(m * p - p * 2), EU(m + p)]), uitleg: `Neem € ${p} per stuk. ${m} × ${p} = ${m * p}. Het wordt iets minder dan € ${m * p}.` }; }
      if (n === 1 && k === 1) { const ok = W(.4), f = ok ? t + d + e : t + d + e + K([200, 300, -100]); return { tekst: `Jip zegt: ${A + d} + ${B + e} = ${f}. Kan dat kloppen? Schat eerst.`, ...kz(ok ? 'Ja, dat kan kloppen' : 'Nee, dat kan niet kloppen', ['Ja, dat kan kloppen', 'Nee, dat kan niet kloppen']), uitleg: `Schat: ${A} + ${B} = ${t}. Het antwoord moet dicht bij ${t} liggen. ${f} ligt daar ${ok ? 'dichtbij' : 'ver vanaf'}.` }; }
      return { tekst: vr(A + d, '+', B + e), ...kn(t, [t + s, t - s, t + 2 * s]), uitleg: `${A + d} is ongeveer ${A}. ${B + e} is ongeveer ${B}. ${A} + ${B} = ${t}.` };
    }
    if (n === 2) { const A = R(3, 7) * 1000, B = R(1, 2) * 1000, a = A + K([-30, -20, 15, 20]), b = B + K([-25, -10, 20, 35]), plus = W(.6), g = plus ? A + B : A - B, o = plus ? '+' : '−';
      return W(.4) ? { tekst: `Welke som helpt je het beste om ${a} ${o} ${b} te schatten?`, ...kz(`${A} ${o} ${B}`, [`${A + 1000} ${o} ${B}`, `${A} ${o} ${B + 1000}`, `${A - 1000} ${o} ${B}`]), uitleg: `Kies ronde getallen die dichtbij liggen. ${a} ligt vlak bij ${A} en ${b} vlak bij ${B}. Ongeveer ${g}.` } : { tekst: vr(a, o, b), ...kn(g, [g + 1000, g - 1000, g + 2000, g + 3000], String), uitleg: `${a} is ongeveer ${A} en ${b} is ongeveer ${B}. ${A} ${o} ${B} = ${g}.` }; }
    if (n === 3) { const A = R(2, 9) * 10, B = R(2, 6) * 10, a = A + K([-1, 1]), b = B + K([-1, 1, 2]), g = A * B; return { tekst: vr(a, '×', b), ...kn(g, [g * 10, g / 10, g + 10 * A]), uitleg: `${a} is bijna ${A} en ${b} is bijna ${B}. ${A} × ${B} = ${G(g)}. Het antwoord ligt daar dichtbij.` }; }
    if (n === 4) { const A = R(2, 20), m = R(3, 8), g = A * m; if (W(.6)) { const p = A - K([.05, .01, .1]); return { tekst: `${hoofd(K(['een boek', 'een spel', 'een shirt', 'een bal']))} kost ${EU(p)}. Ongeveer hoeveel kosten er ${m}?`, ...kz(EU(g), [EU(g + A), EU(g * 10), EU(g - A)]), uitleg: `${EU(p)} is bijna € ${A}. ${m} × ${A} = ${g}. Ongeveer € ${g} dus.` }; } const a = F(A + .1), b = F(m - .1); return { tekst: vr(a, '×', b), ...kn(g, [g * 10, g + 2 * A, g - A]), uitleg: `${a} is ongeveer ${A} en ${b} is ongeveer ${m}. ${A} × ${m} = ${g}.` }; }
    const A = R(2, 9) * 100, B = R(2, 9) * 10, a = A - R(1, 3), b = B - R(1, 2), g = a * b, ok = W(.4), fout = W(.5) ? g * 10 : Math.round(g / 10);
    return { tekst: `De rekenmachine van Mees zegt: ${a} × ${b} = ${G(ok ? g : fout)}. Kan dat kloppen? Schat eerst.`, ...kz(ok ? 'Ja, dat kan kloppen' : fout > g ? 'Nee, het is veel te groot' : 'Nee, het is veel te klein', ['Ja, dat kan kloppen', 'Nee, het is veel te groot', 'Nee, het is veel te klein']), uitleg: `${a} × ${b} is ongeveer ${A} × ${B} = ${G(A * B)}. ${G(ok ? g : fout)} ligt daar ${ok ? 'dichtbij, dus het kan kloppen' : 'ver vandaan, dus er ging iets mis'}.` };
  },
  deelhelft(n) { // eerlijk verdelen, helft en kwart, nog zonder breuken te schrijven
    if (W(.35)) {
      const half = n < 0 || W(.5), g = half ? K([[2, 1], [4, 2], [6, 3]]) : [4, 1], w = g[1] / g[0], f = schud([[3, 1], [4, 3], [5, 2], [6, 1], [4, 1], [2, 1], [3, 2]].filter(x => Math.abs(x[1] / x[0] - w) > .01)).slice(0, 3), al = schud([g, ...f]), L = ['A', 'B', 'C', 'D'];
      return { tekst: `Bij welke cirkel is precies ${half ? 'de helft' : 'een kwart'} gekleurd?`, keuzes: L, keuzeSvg: al.map(x => taart(x[0], x[1], 110)), ant: L[al.indexOf(g)], uitleg: half ? 'De helft betekent: evenveel gekleurd als wit.' : 'Een kwart is 1 van de 4 gelijke delen.' };
    }
    const g = n < 0 ? 2 : n === 0 ? K([2, 4]) : K([2, 3, 4, 5]), q = R(2, g === 2 ? 20 : 9), t = g * q, d = K(DINGEN);
    if (g === 2 && W(.6)) return { tekst: `Hoeveel is de helft van ${t} ${d}?`, ant: q, uitleg: `De helft betekent: verdelen in 2 gelijke groepjes. ${q} + ${q} = ${t}, dus ${q}.` };
    if (g === 4 && W(.5)) return { tekst: `Je verdeelt ${t} ${d} in vier gelijke groepjes. Zo'n groepje is een kwart. Hoeveel zitten erin?`, ant: q, uitleg: `Neem eerst de helft: ${t / 2}. En daar weer de helft van: ${q}.` };
    return { tekst: `${['', '', 'Twee', 'Drie', 'Vier', 'Vijf'][g]} kinderen verdelen ${t} ${d} eerlijk. Hoeveel krijgt ieder?`, ant: q, uitleg: `Ieder krijgt evenveel. ${g} × ${q} = ${t}, dus ieder krijgt er ${q}.` };
  },
  breukbeeld() { const n = K([3, 4, 5, 6, 8, 10]), k = R(1, n - 1); return { tekst: 'Welk deel is gekleurd?', svg: W(.6) ? strook(n, k) : taart(n, k), ...kz(`${k}/${n}`, schud([`${n - k}/${n}`, `${k}/${n + 1}`, `${k + 1}/${n}`, `1/${n}`, `${k}/${n + 2}`].filter(x => Math.abs(breuk(x) - k / n) > .001 && breuk(x) < 1))), uitleg: `Tel eerst alle gelijke delen: ${n}. Dat getal komt onder de streep. Er ${k === 1 ? 'is' : 'zijn'} er ${k} gekleurd: dat komt erboven. Dus ${k}/${n}.` }; },
  breuklijn() { const n = K([2, 3, 4, 5, 6, 8]), k = R(1, n - 1), gezien = new Set(), f = schud([2, 3, 4, 5, 6, 8].flatMap(a => Array.from({ length: a - 1 }, (_, i) => `${i + 1}/${a}`))).filter(x => { const w = breuk(x).toFixed(3); if (Math.abs(w - k / n) < .05 || gezien.has(w)) return false; gezien.add(w); return true; }); return { tekst: 'De lijn loopt van 0 tot 1. Welke breuk hoort bij de pijl?', svg: H.getallenlijn(0, 1, 1 / n, [0, 1], k / n), ...kz(`${k}/${n}`, f), uitleg: `De lijn is verdeeld in ${n} gelijke stukken. De pijl staat na ${k} ${k === 1 ? 'stuk' : 'stukken'}: ${k}/${n}.` }; },
  breukvergelijk() { if (W(.5)) { const n = K([5, 6, 8, 10]), l = schud(Array.from({ length: n - 1 }, (_, i) => i + 1)).slice(0, 3), m = Math.max(...l); return { tekst: 'Welke breuk is het grootst? De strook helpt je.', svg: strook(n, 0), ...kz(`${m}/${n}`, l.map(x => `${x}/${n}`)), uitleg: `Alle delen zijn even groot: stukken van 1/${n}. De meeste stukken is het meest: ${m}/${n}.` }; } const l = schud([2, 3, 4, 5, 6, 8, 10]).slice(0, 3), m = Math.min(...l); return { tekst: 'Welk stuk van de taart is het grootst?', ...kz(`1/${m}`, l.map(x => `1/${x}`)), uitleg: `Hoe minder mensen de taart delen, hoe groter het stuk. Bij 1/${m} deel je met ${m}, dus dat stuk is het grootst.` }; },
  breukdeel(n) { const d = K([[2, 3, 4, 5, 10], [3, 4, 5, 6, 8, 10], [3, 4, 5, 6, 8, 10, 12]][n - 3]), t = n === 3 ? (d === 4 && W(.5) ? 3 : 1) : R(1, d - 1), q = R(2, [12, 15, 30][n - 3]), v = { som: `${t}/${d} deel van ${d * q} =`, ant: t * q, uitleg: `Deel ${d * q} eerst in ${d} gelijke delen: ${d * q} : ${d} = ${q}. Dat is 1/${d} deel.${t > 1 ? ` Je hebt er ${t} nodig: ${t} × ${q} = ${t * q}.` : ''}` }; if (n === 3) v.svg = strook(d, t); return v; },
  breukdec(n) { const l = [['1/2', .5], ['1/4', .25], ['3/4', .75], ['1/10', .1], ['1/5', .2], ...(n >= 4 ? [['3/10', .3], ['2/5', .4], ['3/5', .6], ['4/5', .8], ['7/10', .7], ['9/10', .9], ['1/100', .01], ['7/100', .07]] : [])], [b, d] = K(l), an = schud(l.filter(x => x[0] !== b)), uit = `Denk aan een euro. ${b} van een euro is ${Math.round(d * 100)} cent. Dat is ${F(d)}.`; return W(.5) ? { tekst: `Welk kommagetal is evenveel als ${b}?`, ...kz(F(d), [b.replace('/', ','), ...an.map(x => F(x[1]))]), uitleg: uit } : { tekst: `Welke breuk is evenveel als ${F(d)}?`, ...kz(b, an.map(x => x[0])), uitleg: uit }; },
  breuksom(n) {
    if (n === 4 && W(.4)) { const d = K([3, 4, 5, 6, 8, 10]), k = R(2, d - 1); return { som: `${k} × 1/${d} =`, ...kz(`${k}/${d}`, [`1/${k * d}`, `${k}/${k * d}`, k + 1 < d ? `${k + 1}/${d}` : `1/${d}`]), uitleg: `Je neemt ${k} keer een stuk van 1/${d}. Dat zijn ${k} stukken: ${k}/${d}. De stukken worden niet kleiner.` }; }
    if (n === 5 && W(.6)) { const [a, b, g] = K([['1/2', '1/4', '3/4'], ['1/2', '1/8', '5/8'], ['1/4', '1/8', '3/8'], ['1/3', '1/6', '1/2'], ['2/3', '1/6', '5/6'], ['1/5', '1/10', '3/10'], ['1/2', '1/6', '2/3'], ['1/2', '1/10', '3/5'], ['2/5', '1/10', '1/2'], ['3/4', '1/8', '7/8'], ['1/3', '1/9', '4/9'], ['3/5', '1/10', '7/10']]), [p, r] = a.split('/').map(Number), q = +b.split('/')[1], v = p * q / r, t = `${v + 1}/${q}`; return { tekst: `${K(WIE)} eet ${a} van een taart. ${K(['Tijs', 'Finn', 'Raff'])} eet ${b}. Hoeveel is dat samen?`, ...kz(g, [`${p + 1}/${r + q}`, `1/${r + q}`, `${p + 1}/${r}`, `${v}/${q}`].filter(x => Math.abs(breuk(x) - breuk(g)) > .001)), uitleg: `Maak de stukken even groot: ${a} = ${v}/${q}. Dan ${v}/${q} + 1/${q} = ${t}${t !== g ? `, en dat is ${g}` : ''}.` }; }
    const d = K([5, 6, 7, 8, 9, 10]), t = R(2, d - 1), a = R(1, t - 1), b = t - a; return W(.35) ? { som: `${t}/${d} − ${a}/${d} =`, ...kz(`${b}/${d}`, [`${b + 1}/${d}`, `${b}/${d + 1}`, b > 1 ? `${b - 1}/${d}` : `${b + 2}/${d}`]), uitleg: `Het zijn allemaal stukken van 1/${d}. ${t} stukken min ${a} ${a === 1 ? 'stuk' : 'stukken'} is ${b}: ${b}/${d}.` } : { som: `${a}/${d} + ${b}/${d} =`, ...kz(`${t}/${d}`, [`${t}/${d * 2}`, `${t - 1}/${d}`, `${t}/${d + 1}`]), uitleg: `De stukken zijn even groot: allemaal 1/${d}. ${a} + ${b} = ${t} stukken, dus ${t}/${d}. Het getal onder de streep verandert niet.` };
  },
  procent(n) {
    const p = n === 4 ? K([50, 25, 25, 10, 10, 1]) : K([15, 20, 30, 75, 5, 60, 35, 40]), b = p === 1 ? R(1, 9) * 100 : [25, 75].includes(p) ? R(2, 40) * 4 : [5, 15, 35].includes(p) ? R(1, 20) * 20 : R(2, 40) * 10, a = rnd(b * p / 100), t = { 50: 'de helft', 25: 'een kwart, dus delen door 4', 10: 'een tiende, dus delen door 10', 1: 'een honderdste, dus delen door 100' }[p];
    return { tekst: `Het hele getal ${b} is 100%. Hoeveel is ${p}% daarvan?`, som: `${p}% van ${b} =`, ant: a, uitleg: t ? `${p}% is ${t}. Dat is ${F(a)}.` : p === 75 ? `75% is drie keer een kwart. Een kwart van ${b} is ${b / 4}. Drie keer dat is ${a}.` : `10% van ${b} is ${F(b / 10)}.${p % 10 ? ` 5% is de helft daarvan: ${F(b / 20)}.` : ''} Zo maak je ${p}%: ${F(a)}.` };
  },
  procentterug() { const p = K([50, 25, 10, 20]), d = R(2, p === 50 ? 60 : 20), t = d * 100 / p; return { tekst: `${p}% van een getal is ${d}. Welk getal hoort bij 100%?`, ant: t, uitleg: `${p}% past ${100 / p} keer in 100%. Dus ${100 / p} × ${d} = ${t}.` }; },
  negatief(n) { const a = R(1, 9); if (n === 3) { const t = W(.75) ? -a : a, f = v => (v < 0 ? '−' : '') + Math.abs(v) + ' °C'; return { tekst: 'Deze thermometer ligt plat. Hoeveel graden wijst de pijl aan?', svg: thermometer(t), ...kz(f(t), [f(-t), f(t - 1), f(t + 1)]), uitleg: `Links van de 0 vriest het, rechts van de 0 niet. De pijl staat ${a} ${a === 1 ? 'stapje' : 'stapjes'} ${t < 0 ? 'links' : 'rechts'} van de 0: ${f(t)}.` }; } const b = R(1, 9); return { tekst: `In de nacht was het −${a} °C. Overdag werd het ${b} °C. Hoeveel graden is het verschil?`, svg: thermometer(-a), ant: a + b, eenheid: 'graden', uitleg: `Van −${a} naar 0 is ${a}. Van 0 naar ${b} is ${b}. Samen ${a + b} graden.` }; },
  /* schriftelijk rekenen */
  cijferplus(n) { let a, b; if (n === 2) do { a = R(125, 689); b = R(118, 299); } while ((a % 100) + (b % 100) < 100 && (a % 10) + (b % 10) < 10); else { a = R(1250, 7890); b = R(345, 1999); } return { tekst: 'Reken uit onder elkaar. Pak er papier bij.', svg: cijferbord(a, '+', b, n <= 3), som: `${a} + ${b} =`, ant: a + b, uitleg: uKol(a, b, 1) }; },
  cijfermin(n) { let a, b; if (n === 2) do { a = R(321, 989); b = R(115, a - 100); } while (a % 10 >= b % 10); else { a = n === 3 && W(.6) ? R(4, 9) * 100 + R(0, 9) : R(2001, 7999); b = a > 1000 ? R(345, a - 500) : R(117, a - 110); } return { tekst: 'Reken uit onder elkaar. Pak er papier bij.', svg: cijferbord(a, '−', b, n <= 3), som: `${a} − ${b} =`, ant: a - b, uitleg: uKol(a, b, -1) }; },
  cijferkeer(n) { const a = n === 3 ? R(12, 46) : n === 4 && W(.5) ? R(34, 98) : n === 4 ? R(112, 489) : R(124, 678), b = n === 3 ? R(11, 19) : R(12, 39), e = b % 10, t = b - e, A = Math.round(a / 10) * 10, B = Math.round(b / 10) * 10; return { tekst: `Reken uit op papier. Schatten helpt: ${A} × ${B} = ${G(A * B)}.`, svg: cijferbord(a, '×', b), som: `${a} × ${b} =`, ant: a * b, uitleg: e ? `Splits ${b}. ${e} × ${a} = ${a * e}. ${t} × ${a} = ${a * t}. Samen ${a * e} + ${a * t} = ${a * b}.` : `${t / 10} × ${a} = ${a * t / 10}. Daar 10 keer zoveel van is ${a * b}.` }; },
  cijferdeel(n) { const d = n === 3 ? R(2, 5) : n === 4 ? R(3, 9) : K([6, 7, 8, 9, 11, 12, 15]), q = n === 3 ? R(13, 48) : n === 4 ? R(41, 189) : R(61, 240), a = d * q; let r = a; const u = delen(q).map(s => { const t = `${r} − ${s * d} = ${r - s * d} (${s} keer ${d})`; r -= s * d; return t; }); return { tekst: 'Reken uit op papier. Haal er steeds een grote hap af.', som: `${a} : ${d} =`, ant: q, uitleg: `${u.join('. ')}. De happen samen: ${delen(q).join(' + ')} = ${q}. Controle: ${q} × ${d} = ${a}.` }; },
  rest() { const d = R(4, 12), q = R(4, 20), r = R(1, d - 1), t = d * q + r; return { tekst: `Hoeveel blijft er over als je ${t} deelt door ${d}?`, som: `${t} : ${d} = ${q} rest □`, ant: r, uitleg: `${q} × ${d} = ${q * d}. ${t} − ${q * d} = ${r}. Er blijft dus ${r} over.` }; },
  lijn: n => oud.getallen(n === 3 ? K([3, 4]) : Math.max(0, n === 0 ? K([0, 1]) : n), 'lijn'),
  splits(n) { if (n >= 0) return oud.getallen(n <= 1 ? 0 : 2, 'splits'); const t = R(1, 9), e = R(0, 9), g = t * 10 + e; return W(.5) ? { tekst: `${t} ${t === 1 ? 'tiental' : 'tientallen'} en ${e} eenheden. Welk getal is dat?`, ant: g, uitleg: `${t} tientallen is ${t * 10}. Nog ${e} erbij is ${g}.` } : { tekst: `Welk cijfer staat bij de tientallen in ${g}?`, ant: t, uitleg: `Het eerste cijfer van ${g} zegt hoeveel tientallen er zijn: ${t}.` }; },
  rij(n) { if (n >= 0) return oud.getallen(n, 'rij'); const s = K([2, 5, 10]), om = W(.3), b = om ? s * R(5, 10) : s === 10 ? R(1, 60) : s * R(0, 12), l = [0, 1, 2, 3].map(i => b + (om ? -1 : 1) * i * s); return { tekst: 'Welk getal komt er daarna?', som: `${l.slice(0, 3).join(', ')}, □`, ant: l[3], uitleg: `Er ${om ? `gaat steeds ${s} af` : `komt steeds ${s} bij`}. Na ${l[2]} komt dus ${l[3]}.` }; },
  vergelijk(n) { if (n >= 0) return oud.getallen(0, 'vergelijk'); let a, b; do { a = R(1, 9); b = R(1, 9); } while (a === b); const l = [a * 10 + b, b * 10 + a, a * 10 + b - 1, b * 10 + a - 1], m = Math.max(...l); return { tekst: 'Welk getal is het grootst?', ...kz(String(m), l.map(String)), uitleg: `Kijk eerst naar de tientallen, dan naar de eenheden. ${m} is het grootst.` }; },
};

/* ======================= MARKTKRAAM ======================= */
const WAAR = [['een pot honing', 'potten honing'], ['een kaas', 'kazen'], ['een fles sap', 'flessen sap'], ['een zak appels', 'zakken appels'], ['een doos eieren', 'dozen eieren'], ['een pompoen', 'pompoenen'], ['een bos bloemen', 'bossen bloemen'], ['een brood', 'broden'], ['een taart', 'taarten'], ['een plant', 'planten']];
const bedrag = (van, tot) => R(Math.ceil(van / 5), Math.floor(tot / 5)) * 5 / 100; // in centen, op 5 cent
const NM = {
  tellen(n) { if (n >= 0) return oud.geld(n, 'tellen'); const l = H.bedragMunten(R(3, 28) * 100, true), t = l.reduce((a, b) => a + b, 0) / 100; return { tekst: 'Hoeveel euro is dit samen?', svg: H.geldTekening(l), ant: t, eenheid: 'euro', uitleg: `Begin bij het grootste: ${l.map(v => v / 100).join(' + ')} = ${t} euro.` }; },
  notatie() { const e = R(1, 9), c = K([5, 10, 20, 25, 50, 75, 90].filter(x => x !== e)), g = e + c / 100, c2 = c === 5 ? 50 : c === 50 ? 5 : c + 5; return W(.5) ? { tekst: `Hoe schrijf je ${e} euro en ${c} cent?`, ...kz(EU(g), [EU(e + c2 / 100), EU(e + 1 + c / 100), EU(c + e / 100)]), uitleg: `Voor de komma staan de euro's: ${e}. Achter de komma staan altijd twee cijfers voor de centen. Dus ${EU(g)}.` } : { tekst: `Hoeveel is ${EU(g)}?`, ...kz(`${e} euro en ${c} cent`, [`${c} euro en ${e} cent`, `${e} euro en ${c2} cent`, `${e + 1} euro en ${c} cent`]), uitleg: `Voor de komma lees je de euro's, erachter de centen: ${e} euro en ${c} cent.` }; },
  heel(n) { const [a, b] = schud(WAAR), p = R(2, n < 0 ? 20 : 45), q = R(2, n < 0 ? 20 : 45); if (W(.5)) return { tekst: `${hoofd(a[0])} kost € ${p}. ${hoofd(b[0])} kost € ${q}. Hoeveel euro kost dat samen?`, ant: p + q, eenheid: 'euro', uitleg: uPlus(p, q) }; const t = K([10, 20, 50]), r = R(2, t - 1); return { tekst: `Je hebt € ${t}. Je koopt ${a[0]} van € ${r}. Hoeveel euro houd je over?`, ant: t - r, eenheid: 'euro', uitleg: uMin(t, r) }; },
  aanvul(n) { let c; do { c = n === 0 ? R(1, 19) * 50 : R(11, 190) * 5; } while (c % 100 === 0); const d = Math.ceil(c / 100), v = d * 100 - c; return { tekst: `Je hebt ${EU(c / 100)}. Je wilt € ${d} hebben. Hoeveel moet erbij?`, ant: v / 100, vorm: 'geld', uitleg: `Tel door van ${EU(c / 100)} tot € ${d}. Dat is ${v} cent, dus ${EU(v / 100)}.` }; },
  meest() { const e = R(1, 9), c = R(1, 9), d = R(1, 9), g = schud([...new Set([e * 100 + c * 10, e * 100 + c, e * 100 + d * 10 + 5, e * 100 + R(11, 99)])]).slice(0, 3), m = Math.max(...g); return { tekst: 'Welk bedrag is het meest waard?', ...kz(EU(m / 100), g.map(x => (x % 100 ? EU(x / 100) : EU(x / 100)))), uitleg: `De euro's zijn gelijk. Kijk dan naar de centen: ${g.map(x => `${x % 100} cent`).join(', ')}. ${EU(m / 100)} is het meest.` }; },
  terug(n) { const b = n <= 0 ? 5 : n === 1 ? K([5, 10]) : K([10, 20, 50]), p = n <= 0 ? R(2, 9) * .5 : bedrag(105, b * 100 - 30), c = Math.ceil(p), d = rnd(c - p); return { tekst: `${hoofd(K(WAAR)[0])} kost ${EU(p)}. Je betaalt met € ${b}. Hoeveel krijg je terug?`, ant: rnd(b - p), vorm: 'geld', uitleg: `Tel door vanaf ${EU(p)}. ${d ? `Naar € ${c} is ${EU(d)}. ` : ''}${b > c ? `Naar € ${b} is nog € ${b - c}. ` : ''}Samen ${EU(b - p)}.` }; },
  tienden() {
    const k = R(0, 4), d = R(1, 9);
    if (k === 0) return { tekst: `Hoeveel centimeter is ${F(d / 10)} meter?`, ant: d * 10, eenheid: 'cm', uitleg: `Een tiende meter is 10 centimeter. ${d} keer 10 is ${d * 10} cm.` };
    if (k === 1) { const c = R(1, 9) * 10 + R(1, 9); return { tekst: `Hoeveel meter is ${c} centimeter?`, ...kz(F(c / 100), [F(c / 10), String(c), F(c / 1000)]), uitleg: `100 cm is 1 meter. ${c} cm is ${c} honderdsten: ${F(c / 100)} meter.` }; }
    if (k === 2) { const h = R(1, 9), g = `${R(1, 9)},${d}${h}`, t = W(.5); return { tekst: `Welk cijfer staat op de plek van de ${t ? 'tienden' : 'honderdsten'} in ${g}?`, ant: t ? d : h, uitleg: `Direct achter de komma staan de tienden: ${d}. Daarna komen de honderdsten: ${h}.` }; }
    if (k === 3) return { tekst: `Hoeveel cent is ${F(d / 10)} euro?`, ant: d * 10, eenheid: 'cent', uitleg: `Een tiende euro is 10 cent. ${d} keer 10 is ${d * 10} cent.` };
    const a = R(2, 9), b = R(1, a - 1) * 10 + R(1, 9); return { tekst: 'Welk getal is groter?', ...kz(F(a / 10), [F(b / 100)]), uitleg: `Denk aan geld. ${F(a / 10)} is ${a * 10} cent en ${F(b / 100)} is ${b} cent. Meer cijfers betekent dus niet dat het getal groter is.` };
  },
  ordenen(n) { let l; do { l = schud([R(1, 9) / 100, R(1, 9) / 10, R(11, 99) / 100, n >= 4 ? R(101, 999) / 1000 : R(11, 19) / 10]).slice(0, 3); } while (new Set(l).size < 3); const s = l.slice().sort((a, b) => a - b), t = x => x.map(F).join(' – '); return { tekst: 'Welke rij gaat van klein naar groot?', ...kz(t(s), schud([[s[0], s[2], s[1]], [s[1], s[0], s[2]], [s[2], s[1], s[0]], [s[1], s[2], s[0]]]).map(t)), uitleg: `Maak de getallen even lang met nullen erachter: ${s.map(x => x.toFixed(n >= 4 ? 3 : 2).replace('.', ',')).join(' – ')}. Nu kun je ze goed vergelijken.` }; },
  decsom(n) { // kommagetallen in een situatie
    if (n === 4 && W(.35)) { const a = R(5, 60) / 4; return { som: `2 × ${F(a)} =`, ant: a * 2, uitleg: `Verdubbel eerst de helen: 2 × ${Math.floor(a)} = ${2 * Math.floor(a)}.${a % 1 ? ` Dan wat achter de komma staat: 2 × ${F(a % 1)} = ${F(a % 1 * 2)}.` : ''} Samen ${F(a * 2)}.` }; }
    if (n === 4 && W(.4)) { const h = R(1, 9), d = R(1, 9); return { som: `${h},${d} + □ = ${h + 1}`, ant: (10 - d) / 10, uitleg: `Van ${h},${d} naar ${h + 1} zijn nog ${10 - d} tienden: ${F((10 - d) / 10)}.` }; }
    const a = n === 3 ? R(3, 15) / 4 : R(12, 49) / 10, b = n === 3 ? R(1, 8) / 4 : n === 4 ? R(11, 199) / 100 : R(105, 295) / 100, [d, e] = K([['Een plank is', 'm'], ['Een touw is', 'm'], ['Een mand weegt', 'kg'], ['In een kan zit', 'liter']]);
    return a > b && W(.45) ? { tekst: `${d} ${F(a)} ${e}. Er gaat ${F(b)} ${e} af. Hoeveel ${e} blijft er over?`, ant: rnd(a - b), eenheid: e, uitleg: uMin(a, b) } : { tekst: `${d} ${F(a)} ${e}. Er komt ${F(b)} ${e} bij. Hoeveel ${e} is het dan?`, ant: rnd(a + b), eenheid: e, uitleg: uPlus(a, b) };
  },
  cijfergeld() { const a = bedrag(2100, 6900), b = bedrag(385, 1995), min = W(.45), u = Math.round((min ? a - b : a + b) * 100); return { tekst: 'Reken uit onder elkaar. Zet de komma’s precies onder elkaar.', svg: cijferbord(a, min ? '−' : '+', b, false, true), ant: u / 100, vorm: 'geld', uitleg: `Reken eerst alsof er geen komma staat: ${Math.round(a * 100)} ${min ? '−' : '+'} ${Math.round(b * 100)} = ${u} cent. Dat is ${EU(u / 100)}.` }; },
  schatgeld: () => NG.schatten(4),
  keer(n) { const k = R(2, n <= 0 ? 5 : 9), p = K(n < 0 ? [1, 2, 5, 10] : n === 0 ? [1, 2, 3, .5, 1.5, 2.5] : n === 1 ? [.5, 1.5, 2.5, 1.2, 2.2, .75] : [1.25, 2.4, .75, 1.15, 3.5, 2.25, 4.95, 1.99]), w = K(WAAR), t = rnd(k * p), c = Math.round(p * 100) % 100, h = Math.ceil(p); return { tekst: `${hoofd(w[0])} kost ${EU(p)}. Je koopt ${k} ${w[1]}. Hoeveel betaal je?`, ant: t, vorm: 'geld', uitleg: c >= 95 ? `Reken met € ${h}: ${k} × ${h} = ${k * h}. Dat is ${k} keer ${100 - c} cent te veel. Dus ${EU(t)}.` : `${k} × ${Math.floor(p)} euro = ${k * Math.floor(p)} euro.${c ? ` ${k} × ${c} cent = ${c * k} cent.` : ''} Samen ${EU(t)}.` }; },
  besteKoop() { const e = K(['peren', 'broodjes', 'flesjes sap', 'schriften', 'pompoenen', 'kaarsen']), v = schud([2, 3, 4, 5, 6, 10]).slice(0, 3), p = schud([60, 75, 80, 90, 110, 125, 150]).slice(0, 3), o = v.map((k, i) => [`${k} ${e} voor ${EU(k * p[i] / 100)}`, p[i] / 100]), b = o.reduce((a, x) => x[1] < a[1] ? x : a); return { tekst: 'Welke aanbieding is per stuk het goedkoopst?', ...kz(b[0], o.map(x => x[0])), uitleg: `Reken uit wat één stuk kost. ${o.map(x => `${x[0]} is ${EU(x[1])} per stuk`).join('. ')}. Het goedkoopst is ${b[0]}.` }; },
};

/* ======================= KOEIENSTAL ======================= */
const NT = {
  klok(n) { if (n >= 0) return oud.tijd(n, 'klok'); const u = R(1, 12), m = K([0, 30]), t = klokWoorden(u, m); return { tekst: 'Hoe laat is het?', svg: H.klok(u, m), ...kz(t, [klokWoorden(u, 30 - m), klokWoorden(u + 1, m), klokWoorden(u - 1, m)]), uitleg: m ? `De grote wijzer staat onderaan op de 6: het is half. De kleine wijzer is onderweg naar de ${u % 12 + 1}. Het is ${t}.` : `De grote wijzer staat recht omhoog: het is een heel uur. De kleine wijzer wijst de ${u} aan: ${t}.` }; },
  duur(n) {
    const u = R(1, 10);
    if (n === 0 && W(.6)) { const m = K([0, 15, 30, 45]), d = K([15, 30, 45]), [a, b] = plusMin(u, m, d); return { tekst: `De markt duurt van ${klokWoorden(u, m)} tot ${klokWoorden(a, b)}. Hoe lang is dat?`, ...kz({ 15: 'een kwartier', 30: 'een half uur', 45: 'drie kwartier' }[d], ['een kwartier', 'een half uur', 'drie kwartier', 'een uur']), uitleg: `Ga in stapjes van een kwartier verder vanaf ${klokWoorden(u, m)}. Dat ${d === 15 ? 'is 1 stapje' : `zijn ${d / 15} stapjes`}, dus ${d} minuten.` }; }
    if (n >= 0) return oud.tijd(n, 'duur');
    const m = K([0, 30]), d = K([30, 60, 120]), [a, b] = plusMin(u, m, d), t = { 30: 'een half uur', 60: 'een uur', 120: 'twee uur' }; return { tekst: `De geiten zijn buiten van ${klokWoorden(u, m)} tot ${klokWoorden(a, b)}. Hoe lang is dat?`, ...kz(t[d], Object.values(t)), uitleg: `Van ${klokWoorden(u, m)} tot ${klokWoorden(a, b)} draait de grote wijzer ${{ 30: 'een half rondje', 60: 'een heel rondje', 120: 'twee rondjes' }[d]}. Dat is ${t[d]}.` };
  },
  later(n) { if (n >= 0) return oud.tijd(n, 'later'); const u = R(1, 11), m = K([0, 30]), d = K([30, 60]), t = plusMin(u, m, d); return { tekst: `Het is ${klokWoorden(u, m)}. Hoe laat is het over ${d === 30 ? 'een half uur' : 'een uur'}?`, svg: H.klok(u, m), ...kz(klokWoorden(...t), [klokWoorden(t[0] + 1, t[1]), klokWoorden(u, m), klokWoorden(t[0], 30 - t[1])]), uitleg: `De grote wijzer draait ${d === 30 ? 'een half rondje' : 'een heel rondje'} verder. Dan is het ${klokWoorden(...t)}.` }; },
  uurmin(n) { const u = R(1, n >= 4 ? 4 : 2), m = R(1, 11) * 5, t = u * 60 + m, f = (a, b) => `${a} uur en ${b} minuten`; return W(.5) ? { tekst: `Hoeveel uur en minuten is ${t} minuten?`, ...kz(f(u, m), [f(u, m === 55 ? 5 : m + 5), f(u + 1, m), f(u, m >= 30 ? m - 20 : m + 20)]), uitleg: `Een uur is 60 minuten. ${u} uur is ${u * 60} minuten. ${t} − ${u * 60} = ${m}. Dus ${f(u, m)}.` } : { tekst: `Hoeveel minuten is ${f(u, m)}?`, ant: t, eenheid: 'minuten', uitleg: `${u} × 60 = ${u * 60}. Plus ${m} is ${t} minuten.` }; },
  omreken(n) {
    if (n > 1) return oud.tijd(n, 'omreken');
    const k = R(2, n ? 6 : 4), l = [['een half uur', 'minuten', 30, 'Een uur heeft 60 minuten. De helft daarvan is 30 minuten.'], ['een kwartier', 'minuten', 15, 'Een uur heeft 60 minuten. Een kwartier is een kwart daarvan: 15 minuten.'], ['drie kwartier', 'minuten', 45, 'Een kwartier is 15 minuten. 3 × 15 = 45 minuten.'], [`${k} uur`, 'minuten', k * 60, `Een uur is 60 minuten. ${k} × 60 = ${k * 60} minuten.`], [`${k} weken`, 'dagen', k * 7, `Een week heeft 7 dagen. ${k} × 7 = ${k * 7} dagen.`], [`${k} jaar`, 'maanden', k * 12, `Een jaar heeft 12 maanden. ${k} × 12 = ${k * 12} maanden.`], ...(n ? [['anderhalf uur', 'minuten', 90, 'Een uur is 60 minuten en een half uur is 30 minuten. 60 + 30 = 90 minuten.'], [`${k} minuten`, 'seconden', k * 60, `Een minuut is 60 seconden. ${k} × 60 = ${k * 60} seconden.`], [`${k} dagen`, 'uur', k * 24, `Een dag duurt 24 uur. ${k} × 24 = ${k * 24} uur.`]] : [])], [a, e, x, u] = K(l);
    return { tekst: `Hoeveel ${e} is ${a}?`, ant: x, eenheid: e, uitleg: u };
  },
  snelheid(n) {
    const v = n === 4 ? K([12, 16, 20, 30, 40, 60]) : K([16, 18, 24, 48, 80, 90]), w = v > 30 ? 'auto' : 'fietser', k = R(0, 2), t = R(2, 4);
    if (k === 0) return { tekst: `Een ${w} legt ${v * t} km af in ${t} uur. Hoeveel km per uur is dat gemiddeld?`, ant: v, eenheid: 'km per uur', uitleg: `Per uur is het ${v * t} : ${t} = ${v} km.` };
    if (k === 1) { const [f, s] = K(n === 4 ? [[.5, 'een half uur'], [2, '2 uur'], [3, '3 uur']] : [[1.5, 'anderhalf uur'], [.5, 'een half uur'], [2.5, 'twee en een half uur']]); return { tekst: `Een ${w} rijdt steeds even snel: ${v} km in een uur. Hoeveel km is dat in ${s}?`, ant: v * f, eenheid: 'km', uitleg: `In een uur ${v} km. In een half uur ${v / 2} km. In ${s} is dat ${v * f} km.` }; }
    return { tekst: `Een boot vaart ${v} km per uur. Hoeveel uur duurt een tocht van ${v * t} km?`, ant: t, eenheid: 'uur', uitleg: `${v * t} : ${v} = ${t} uur.` };
  },
  geldtijd() { const p = K([4, 6, 8, 10, 12]), h = K([1.5, 2, 2.5, 3, 3.5]), u = R(9, 14), [a, b] = plusMin(u, 0, h * 60); return { tekst: `Mees verhuurt een bootje voor € ${p} per uur. Noor vaart van ${dig(u, 0)} tot ${dig(a, b)}. Hoeveel betaalt ze?`, ant: p * h, vorm: 'geld', uitleg: `Van ${dig(u, 0)} tot ${dig(a, b)} is ${F(h)} uur. ${F(h)} × ${p} = ${F(p * h)} euro.` }; },
};

window.MV_NIV = { R, K, W, rnd, N, EU, schud, kz, kn, hoofd, delen, uPlus, uMin, uKol, oud, eigen: { getallen: NG, geld: NM, tijd: NT } };
})();
