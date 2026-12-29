/* De rivier: over de kaart varen (topografie) en vissen. Plekken staan in rivier_plekken.js, de kaarten in rivier_kaart.js. */
'use strict';
(() => {
const GROEPEN = window.MV_PLEKKEN, NL = 'nl', PLEKKEN = {};
for (const s in GROEPEN) {
  PLEKKEN[s] = [];
  GROEPEN[s].forEach((g, gi) => { g.gi = gi; g.lijst = g.items.map(([n, soort, waar, hint, alt]) => { const p = { i: PLEKKEN[s].length, n, soort, waar, hint, alt: alt || [], g }; PLEKKEN[s].push(p); return p; }); });
}
/* leervolgorde: eerst Nederland, daarna de rest. Dit staat los van de opslagvolgorde. */
const ORDE = Object.fromEntries(Object.entries(GROEPEN).map(([s, G]) => [s, G.filter(g => g.kaart === NL).concat(G.filter(g => g.kaart !== NL))]));
Object.values(ORDE).forEach(l => l.forEach((g, i) => { g.nr = i; }));
const VISMAX = 3, DREMPEL = .75; // een hele ronde met minstens 75% goed = 1 keer vissen, en hooguit 3 keer op een dag
const VRAAG = { provincie: 'Welke provincie is dit?', hoofdstad: 'Welke hoofdstad is dit?', stad: 'Welke stad is dit?', land: 'Welk land is dit?', rivier: 'Welke rivier is dit?', zee: 'Welk water is dit?', gebied: 'Welk gebied is dit?', berg: 'Welk gebergte is dit?', eiland: 'Welk eiland is dit?', groep: 'Hoe heten deze landen samen?', top: 'Welke berg is dit?' };
const WAT = { provincie: 'de provincie', hoofdstad: 'de hoofdstad', stad: 'de stad', land: 'het land', rivier: 'de rivier', zee: 'het water', gebied: 'het gebied', berg: 'het gebergte', eiland: 'het eiland', groep: '', top: 'de berg' };

/* ---------- vissen: volgorde nooit wijzigen ---------- */
const VIS = [
  ['bot', 20, 45, 'Een platvis. Zijn ogen zitten allebei aan dezelfde kant.'], ['harder', 30, 60, 'Hij eet vooral algen en zwemt graag bij de kust.'], ['winde', 25, 50, 'Hij houdt van stromend water.'],
  ['barbeel', 35, 75, 'Met de draden bij zijn bek zoekt hij eten op de bodem.'], ['snoekbaars', 35, 85, 'Hij kan heel goed zien in het donker.'], ['zeebaars', 30, 75, 'Een zilveren rover uit zee. Soms zwemt hij de rivier in.'],
  ['zeelt', 20, 50, 'Zijn huid is dik en glibberig en zijn ogen zijn rood.'], ['forel', 20, 50, 'Hij wil koud en helder water.'], ['zalm', 50, 100, 'Hij wordt in de rivier geboren, zwemt naar zee en komt later terug.'],
  ['kwabaal', 25, 60, 'Familie van de kabeljauw, maar hij leeft in zoet water.'], ['meerval', 120, 220, 'De grootste zoetwatervis van Nederland.'], ['steur', 100, 200, 'Een heel oude soort met harde platen op zijn rug. In het echt is hij zeldzaam.'],
].map(([k, min, max, feit], i) => ({ i, k, min, max, feit, reus: i > 9 }));
const V = Object.fromEntries(VIS.map(v => [v.k, v]));
const WATER = { noord: ['bot', 'harder', 'zeelt', 'steur'], oost: ['winde', 'barbeel', 'zeelt', 'meerval'], west: ['zeebaars', 'snoekbaars', 'bot', 'steur'], zuid: ['forel', 'zalm', 'kwabaal', 'meerval'], benelux: ['bot', 'zeebaars', 'snoekbaars', 'meerval'], duits: ['barbeel', 'winde', 'zeelt', 'kwabaal', 'steur'], frans: ['forel', 'zalm', 'harder', 'meerval'], rest: VIS.map(v => v.k) };
function waterVan(p) {
  if (p.g.kaart !== NL) return WATER[p.g.k] || WATER.rest;
  const [x, y] = plaats(p), h = MV_KAART.nl.h; return x < 420 && y > 330 ? WATER.west : y < h * .36 ? WATER.noord : y > h * .62 ? WATER.zuid : WATER.oost;
}

/* ---------- opslag: 2 tekens per plek, eerst hoe goed (0-5, '-' = nog niet gezien), dan de dag mod 36 ---------- */
const getal = (x, m = 1e6) => Math.max(0, Math.min(m, parseInt(x, 10) || 0));
const nieuw = () => ({ b: '', vis: VIS.map(() => [0, 0]), g: 0, keer: 0, dag: 0, k: 0, z: 0, vd: 0, vn: 0, t: '' }); // vd, vn = hoe vaak hij op welke dag viste, t = tocht die nog open staat
const tekst = r => (r.b || r.g || r.keer || r.t || r.vis.some(v => v && v[0]) ? [r.b, VIS.map((_, i) => { const v = r.vis[i] || [0, 0]; return v[0] ? v[0].toString(36) + '-' + v[1].toString(36) : ''; }).join('_'), r.g, r.keer, r.dag, r.k, r.z, r.vd || 0, r.vn || 0, r.t || ''].join('.') : '');
function lees(t) {
  const r = nieuw(); if (!t || typeof t !== 'string') return r;
  const d = t.split('.'); if (/^([-0-5][0-9a-z])*$/.test(d[0])) r.b = d[0];
  (d[1] || '').split('_').forEach((x, i) => { if (x && VIS[i]) { const [a, c] = x.split('-').map(n => parseInt(n, 36) || 0); r.vis[i] = [a, c || 0]; } });
  [r.g, r.keer, r.dag, r.k, r.z, r.vd, r.vn] = [2, 3, 4, 5, 6, 7, 8].map(i => getal(d[i])); r.t = /^\w+-\d+-(\w\w)*-(\w\w)*$/.test(d[9] || '') ? d[9] : ''; return r;
}
const box = (r, i) => { const c = r.b[i * 2]; return !c || c === '-' ? -1 : +c; };
const geleden = (r, i, dag) => (box(r, i) < 0 ? 36 : (dag % 36 - parseInt(r.b[i * 2 + 1], 36) + 36) % 36);
function zet(r, i, b, dag) { let s = r.b; while (s.length < i * 2 + 2) s += '-0'; r.b = s.slice(0, i * 2) + b + (dag % 36).toString(36) + s.slice(i * 2 + 2); }
const visOver = (r, dag) => Math.max(0, VISMAX - (r.vd === dag ? r.vn : 0));
/* open tocht: naam-aantal-gemist-nog te doen, elke plek 2 tekens */
const codes = l => l.map(p => p.i.toString(36).padStart(2, '0')).join('');
const uitCodes = (sp, t) => (t.match(/../g) || []).map(c => PLEKKEN[sp][parseInt(c, 36)]).filter(Boolean);
function openTocht(r, sp, l) { if (!r.t) return null; const [id, tot, mis, nog] = r.t.split('-'), t = l.find(x => x.id === id); return t ? { t, tot: +tot, mis: uitCodes(sp, mis), nog: uitCodes(sp, nog) } : null; }
const deel = (r, l, n) => l.filter(p => box(r, p.i) >= n).length;
const TOETS1 = Date.UTC(2027, 0, 7) / 864e5, TOETS2 = Date.UTC(2027, 0, 14) / 864e5;
const kent = (r, g) => deel(r, g.lijst, 2) >= g.lijst.length * .8;
const isOpen = (r, sp, g) => { if (sp === 'finn' && ['benelux', 'duits', 'frans', 'eu_west', 'hoofd'].includes(g.k)) return true; const v = ORDE[sp][g.nr - 1]; return !v || kent(r, v) || deel(r, g.lijst, 0) > 0; };
/* tochten waaruit hij kan kiezen; de eerste is het advies van vandaag */
function tochten(r, sp, dag) {
  const G = ORDE[sp], open = G.filter(g => isOpen(r, sp, g)), nl = open.filter(g => g.kaart === NL && !kent(r, g))[0]; let l = open.map(g => ({ id: g.k, naam: g.naam, g: [g], img: g.img })), eerst = open[open.length - 1].k;
  const pr = open.find(g => g.k === 'prov'), hs = open.find(g => g.k === 'hoofd');
  if (pr && hs) l.splice(l.findIndex(x => x.id === 'hoofd') + 1, 0, { id: 'provhoofd', naam: 'Provincies en hoofdsteden', g: [pr, hs], img: 'forel' });
  if (sp === 'finn') {
    if (dag < TOETS1) { l = [{ id: 'toets1', naam: 'Benelux en Duitsland door elkaar', g: G.filter(g => g.k === 'benelux' || g.k === 'duits'), img: 'snoekbaars', bij: 'Je toets is op donderdag 7 januari' }, ...l]; eerst = 'toets1'; }
    else if (dag < TOETS2) { eerst = 'frans'; l.find(x => x.id === 'frans').bij = 'Je toets is op donderdag 14 januari'; }
    if (nl) eerst = nl.k; // Nederland gaat voor; de toetstocht staat er direct onder
  } else if (open.length > 2) l.push({ id: 'mix', naam: 'Alles door elkaar', g: open, img: 'zalm' });
  l.unshift(...l.splice(l.findIndex(x => x.id === eerst), 1)); l[0].advies = true;
  const t = l.findIndex((x, i) => i && x.bij); if (t > 1) l.splice(1, 0, ...l.splice(t, 1));
  return { l, dicht: G.filter(g => !open.includes(g)) };
}

/* ---------- kaart ---------- */
const DEC = {}, r2 = x => Math.round(x * 10) / 10;
const ringen = t => DEC[t] || (DEC[t] = t.split('|').filter(Boolean).map(s => { const n = s.split(' ').map(Number), o = []; let x = 0, y = 0; for (let i = 0; i < n.length; i += 2) { x += n[i]; y += n[i + 1]; o.push([x, y]); } return o; }));
const pad = (t, dicht) => ringen(t).map(r => 'M' + r.map(p => p.join(' ')).join('L') + (dicht ? 'Z' : '')).join('');
function proj(k, lon, lat) { const [a, b, c, d] = k.v, f = Math.cos((c + d) / 2 * Math.PI / 180), s = 1000 / ((b - a) * f); return [(lon - a) * f * s, (d - lat) * s]; }
const schaal = k => k.h / (k.v[3] - k.v[2]); // kaartpunten per breedtegraad
const vlakVan = (k, c) => k.vlak[c] || k.basis[c] || '';
const inVlak = (rs, x, y) => { let binnen = false; rs.forEach(r => { for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [a, b] = r[i], [c, d] = r[j]; if ((b > y) !== (d > y) && x < (c - a) * (y - b) / (d - b) + a) binnen = !binnen; } }); return binnen; };
const totStuk = (x, y, [a, b], [c, d]) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)); };
const totLijn = (rs, x, y, dicht) => { let m = 1e9; rs.forEach(r => { for (let i = dicht ? 0 : 1; i < r.length; i++) m = Math.min(m, totStuk(x, y, r[i ? i - 1 : r.length - 1], r[i])); }); return m; };
const kaartVan = p => MV_KAART[p.g.kaart];
const vlakken = p => (typeof p.waar === 'string' ? [p.waar] : p.waar.m || null);
const isPunt = p => Array.isArray(p.waar);
const familie = p => (isPunt(p) ? 'punt' : p.waar.l ? 'lijn' : p.waar.z ? 'zee' : 'vlak');
function kader(g) { const k = MV_KAART[g.kaart]; if (!g.zicht) return [0, 0, 1000, k.h]; const [a, b, c, d] = g.zicht, p = proj(k, a, d), q = proj(k, b, c); return [p[0], p[1], q[0] - p[0], q[1] - p[1]]; }
/* waar de boot aanlegt: het ruimste punt binnen een vlak, of halverwege een rivier */
const PL = new Map();
function plaats(p) {
  if (PL.has(p)) return PL.get(p);
  const k = kaartVan(p); let q;
  if (isPunt(p)) q = proj(k, ...p.waar);
  else if (p.waar.z) q = proj(k, p.waar.z[0], p.waar.z[1]);
  else if (p.waar.l) { const r = ringen(k.lijn[p.waar.l]).slice().sort((a, b) => b.length - a.length)[0], m = r.filter(([x, y]) => x > 40 && x < 960 && y > 40 && y < k.h - 40), z = m.length ? m : r; q = z[Math.floor(z.length / 2)]; }
  else {
    const rs = ringen(vlakVan(k, vlakken(p)[0])), kd = kader(p.g), al = rs.flat(), X = al.map(a => a[0]), Y = al.map(a => a[1]);
    const a = Math.max(kd[0], Math.min(...X)), b = Math.min(kd[0] + kd[2], Math.max(...X)), c = Math.max(kd[1], Math.min(...Y)), d = Math.min(kd[1] + kd[3], Math.max(...Y)); let best = -1; q = [(a + b) / 2, (c + d) / 2];
    for (let i = 1; i < 18; i++) for (let j = 1; j < 18; j++) {
      const x = a + (b - a) * i / 18, y = c + (d - c) * j / 18; if (!inVlak(rs, x, y)) continue;
      const m = Math.min(totLijn(rs, x, y, true), x - kd[0], kd[0] + kd[2] - x, y - kd[1], kd[1] + kd[3] - y); if (m > best) { best = m; q = [x, y]; }
    }
  }
  PL.set(p, q); return q;
}
/* hoe ver is een tik van deze plek? */
function afstand(p, x, y, e) {
  const k = kaartVan(p), q = plaats(p), f = familie(p);
  if (f === 'punt') return Math.hypot(x - q[0], y - q[1]) / (e * 46);
  if (f === 'lijn') return totLijn(ringen(k.lijn[p.waar.l]), x, y) / (e * 30);
  if (f === 'zee') {
    const land = Object.values(k.basis).concat(p.g.kaart === NL ? Object.values(k.vlak) : []);
    if (land.some(t => inVlak(ringen(t), x, y) && !(k.meer && inVlak(ringen(k.meer), x, y)) && totLijn(ringen(t), x, y, true) > e * 10)) return 9;
    return Math.hypot(x - q[0], y - q[1]) / (p.waar.z[2] * schaal(k)) * .5;
  }
  let m = 9; vlakken(p).forEach(c => { const rs = ringen(vlakVan(k, c)); m = Math.min(m, inVlak(rs, x, y) ? 0 : totLijn(rs, x, y, true) / (e * 14)); }); return m;
}
function raak(p, x, y, e) { // [goed, wat hij aantikte]
  const f = familie(p), l = p.g.lijst.filter(q => familie(q) === f && (f === 'zee' || f === 'lijn' || q.soort === p.soort || (f === 'punt' && p.g.k !== 'water'))).map(q => [afstand(q, x, y, e), q]).filter(a => a[0] < (f === 'vlak' ? .01 : f === 'zee' ? 3 : 1.6)).sort((a, b) => a[0] - b[0]);
  if (f === 'vlak') return [afstand(p, x, y, e) < 1, l.length ? l[0][1] : null];
  return [l.length > 0 && l[0][1] === p, l.length ? l[0][1] : null];
}

/* ---------- toestand van de tocht ---------- */
let C = null, T = null, W = 0, F = null; // T = tocht, F = het vissen, W telt schermen, zodat oude wachttijden niets meer doen
const $ = s => C.body.querySelector(s), alle = s => C.body.querySelectorAll(s), kies = l => l[Math.floor(Math.random() * l.length)];
const schud = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const na = (ms, f) => { const w = W; setTimeout(() => { if (w === W && C.open()) f(); }, ms); };
const rustig = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
const hoofd = s => s[0].toUpperCase() + s.slice(1);
const plat = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '');
function lev(a, b) { let v = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); v = n; } return v[b.length]; }
const voorKnop = () => (C.voorlees() ? '<button class="knop knop-klein knop-licht rv-voor" data-voor>&#128264; Lees voor</button>' : '');
const koppelVoor = t => { const b = $('[data-voor]'); if (b) b.addEventListener('click', () => C.spreek(t)); };

/* ---------- de haven: tocht kiezen en vissenboek ---------- */
function haven() {
  W++; T = null; const r = C.rv(), { l, dicht } = tochten(r, C.speler(), C.dag()), n = r.vis.filter(v => v && v[0]).length;
  C.startSessie(); C.openOefen('De rivier'); C.body.closest('.oefen-doos').classList.add('ts-vol');
  const over = visOver(r, C.dag()), op = openTocht(r, C.speler(), l);
  const intro = 'In een tocht vaar je langs alle plekken van de kaart. Heb je er genoeg in één keer goed, dan mag je vissen. ' + (over ? `Vandaag kan dat nog ${over} keer.` : 'Vandaag heb je al drie keer gevist. Varen mag altijd.');
  const kaart = (t, i) => `<button class="rv-tocht ${t.advies && !op ? 'advies' : ''}" data-t="${i}"><img src="assets/${t.advies ? 'rv_boot' : 'vis_' + t.img}.webp" alt=""><span><b>${t.naam}</b><i>${[t.bij || (t.advies ? 'Hier kun je vandaag het beste varen' : ''), `${t.g.reduce((s, g) => s + g.lijst.length, 0)} plekken`].filter(Boolean).join(', ')}</i></span></button>`;
  const vak = v => { const [a, cm] = r.vis[v.i] || [0, 0]; return `<div class="${a ? '' : 'dicht'} ${v.reus ? 'reus' : ''}"><img src="assets/vis_${v.k}.webp" alt=""><b>${a ? hoofd(v.k) : '?'}</b><span>${a ? `${a} keer, grootste ${cm} cm` : v.reus ? 'Een zeldzame reus' : 'Nog niet gevangen'}</span>${a ? `<small>${v.feit}</small>` : ''}</div>`; };
  C.body.innerHTML = `<div class="rv rv-haven"><div class="rv-kolom"><p class="rv-intro">${voorKnop()}${intro}</p><h3>Waar vaar je heen?</h3>
    <div class="rv-tochten">${op ? `<button class="rv-tocht advies" data-verder><img src="assets/rv_boot.webp" alt=""><span><b>Vaar verder: ${op.t.naam}</b><i>${op.nog.length ? `Nog ${op.nog.length} van de ${op.tot} plekken` : 'Alle plekken gehad, bekijk je uitslag'}</i></span></button>` : ''}${l.map(kaart).join('')}${dicht.map(g => `<div class="rv-tocht dicht"><img src="assets/vis_${g.img}.webp" alt=""><span><b>${g.naam}</b><i>Gaat later open</i></span></div>`).join('')}</div>
    <h3>Vissenboek van de rivier: ${n} van ${VIS.length}</h3><div class="rv-boek">${VIS.map(vak).join('')}</div></div></div>`;
  C.body.scrollTop = 0; koppelVoor(`${intro} Waar vaar je heen? ${l[0].naam}. ${l[0].bij || 'Dat is vandaag de beste tocht'}.`);
  alle('[data-t]').forEach(b => b.addEventListener('click', () => start(l[+b.dataset.t])));
  if (op) $('[data-verder]').addEventListener('click', () => start(op.t, op));
}
// Finn kent Nederland en zijn toetskaarten al een beetje: daar krijgt hij meteen de vraag, en in één keer goed telt dubbel
const vlot = (sp, g) => sp === 'finn' && (g.kaart === NL || ['benelux', 'duits', 'frans'].includes(g.k));
function start(t, op) { // een ronde is de hele kaart: elke plek precies één keer, steeds in een andere volgorde
  const r = C.rv(), sp = C.speler(), dag = C.dag(), al = op ? op.nog : t.g.flatMap(g => g.lijst);
  const nieuwe = schud(al.filter(p => box(r, p.i) < 0)), her = al.filter(p => box(r, p.i) >= 0);
  // Finn kent zijn toetskaarten al uit zijn eigen spel; bij andere nieuwe plekken eerst kennismaken, dan iets anders, dan pas de vraag
  const A = nieuwe.map(p => (vlot(sp, p.g) ? [{ p }] : [{ p, intro: true }, { p }])), B = schud(her).map(p => [{ p }]), wacht = [], rij = [];
  while (A.length || B.length || wacht.length) {
    if (wacht.length && (wacht[0].na <= 0 || (!A.length && !B.length))) { rij.push(wacht.shift().s); wacht.forEach(w => w.na--); continue; }
    const s = A.length && (!B.length || Math.random() < A.length / (A.length + B.length)) ? A.shift() : B.shift(); rij.push(s[0]); wacht.forEach(w => w.na--); if (s[1]) wacht.push({ s: s[1], na: 1 });
  }
  T = { t, rij, nr: -1, klaar: 0, tot: op ? op.tot : al.length, mis: op ? op.mis : [], nog: al.slice(), vis: null, pos: null, dag, sp }; r.t = opslagTocht(); C.bewaar(); volgende();
}

const opslagTocht = () => [T.t.id, T.tot, codes(T.mis), codes(T.nog)].join('-');
const aantalGoed = () => T.tot - T.mis.length - T.nog.length, nodig = () => Math.ceil(T.tot * DREMPEL);
function geteld(s, inEen) { if (s.her || !T.nog.includes(s.p)) return; T.nog = T.nog.filter(p => p !== s.p); if (!inEen) T.mis.push(s.p); C.rv().t = opslagTocht(); }
function rondAf() { const r = C.rv(); if (!r.t) return; r.t = ''; r.keer++; r.dag = T.dag; } // de tocht is helemaal klaar

/* ---------- één stop ---------- */
function volgende() { W++; T.nr++; T.fase = 'vraag'; if (T.nr >= T.rij.length) return uitslag(); stop(); }
function vormVoor(s) {
  const b = box(C.rv(), s.p.i), x = Math.random();
  if (s.intro) return 'intro'; if (s.p.soort === 'groep') return 'kies';
  if (b < 1) return x < .6 ? 'wijs' : 'kies'; if (b < 2) return x < .5 ? 'wijs' : 'kies';
  return x < (T.sp === 'finn' ? .55 : b > 2 ? .4 : .2) ? 'typ' : x < .75 ? 'wijs' : 'kies';
}
const TINT = ['#f6dfa4', '#cfe6a8', '#f3c9a5', '#d9d3ee', '#bfe3c9', '#f5d3cf'], KLEUR = { gr: 0, fr: 1, dr: 2, ov: 3, fl: 5, ge: 4, ut: 0, nh: 2, zh: 1, ze: 0, nb: 3, li: 2 };
const eenheid = kd => Math.max(kd[2], kd[3]) / 1000 * (C && C.body.clientWidth < 620 ? 1.35 : 1);
function kaartSvg(p, vorm) {
  const g = p.g, k = MV_KAART[g.kaart], kd = kader(g), e = eenheid(kd), nl = g.kaart === NL, f = familie(p);
  const eigen = nl ? [] : g.lijst.map(q => q.waar).filter(w => typeof w === 'string' && k.basis[w]);
  let h = `<rect x="${kd[0]}" y="${kd[1]}" width="${kd[2]}" height="${kd[3]}" class="rv-zee"/>`;
  h += Object.entries(k.basis).map(([c, t]) => `<path d="${pad(t, 1)}" class="rv-land ${eigen.includes(c) ? 'eigen' : ''}"/>`).join('');
  if (nl) h += Object.entries(k.vlak).map(([c, t]) => `<path d="${pad(t, 1)}" class="rv-prov" fill="${g.k === 'water' ? '#f3e6bd' : TINT[KLEUR[c]]}"/>`).join('');
  if (k.meer) h += `<path d="${pad(k.meer, 1)}" class="rv-meer"/>`;
  if (!nl && (p.soort === 'gebied' || p.soort === 'berg')) h += g.lijst.filter(q => q.soort === p.soort).map(q => `<path d="${pad(k.vlak[q.waar], 1)}" class="rv-streek ${p.soort}"/>`).join('');
  h += Object.values(k.lijn).map(t => `<path d="${pad(t)}" class="rv-stroom ${f === 'lijn' ? 'dik' : ''}"/>`).join('');
  if (f === 'punt' && vorm === 'wijs') h += g.lijst.filter(q => isPunt(q)).map(q => { const [x, y] = plaats(q); return `<circle cx="${r2(x)}" cy="${r2(y)}" r="${r2(8.5 * e)}" class="rv-stip"/>`; }).join('');
  return `<svg class="rv-svg" viewBox="${kd.map(r2).join(' ')}" preserveAspectRatio="xMidYMid meet" style="--e:${e}" role="img" aria-label="Kaart"><defs><clipPath id="rv-rand"><rect x="${kd[0]}" y="${kd[1]}" width="${kd[2]}" height="${kd[3]}" rx="${16 * e}"/></clipPath></defs><g clip-path="url(#rv-rand)">${h}</g><rect x="${kd[0]}" y="${kd[1]}" width="${kd[2]}" height="${kd[3]}" rx="${16 * e}" class="rv-lijst"/><g clip-path="url(#rv-rand)"><g class="rv-doel"></g></g><path class="rv-spoor"/><g class="rv-boot"><image href="assets/rv_boot.webp" width="${78 * e}" height="${78 * e}" x="${-39 * e}" y="${-90 * e}"/></g><g class="rv-label"></g></svg>`;
}
function doel(p, cls = '') {
  const k = kaartVan(p), e = eenheid(kader(p.g)), [x, y] = plaats(p), f = familie(p), g = $('.rv-doel'); if (!g) return;
  if (f === 'vlak') g.innerHTML = vlakken(p).map(c => `<path d="${pad(vlakVan(k, c), 1)}" class="rv-hier ${cls}"/>`).join('');
  else if (f === 'lijn') g.innerHTML = `<path d="${pad(k.lijn[p.waar.l])}" class="rv-hierlijn ${cls}"/>`;
  else if (f === 'zee') { const s = p.waar.z[2] * schaal(k); g.innerHTML = `<ellipse cx="${x}" cy="${y}" rx="${Math.max(26 * e, s * .42)}" ry="${Math.max(18 * e, s * .3)}" class="rv-hierzee ${cls}"/>`; }
  else g.innerHTML = `<circle cx="${x}" cy="${y}" r="${22 * e}" class="rv-ring ${cls}"/><circle cx="${x}" cy="${y}" r="${10 * e}" class="rv-stip hier ${cls}"/>`;
}
function label(p) {
  const kd = kader(p.g), e = eenheid(kd), [x, y] = plaats(p), b = p.n.length * 10.5 * e, X = Math.max(kd[0] + b, Math.min(kd[0] + kd[2] - b, x)), onder = y + 60 * e < kd[1] + kd[3];
  $('.rv-label').innerHTML = `<text x="${X}" y="${onder ? y + 52 * e : y - 100 * e}" font-size="${34 * e}">${p.n}</text>`;
}
const zee = g => (g.kaart === NL ? NL : g.k);
function zetBoot(p) { const b = $('.rv-boot'); if (b) b.setAttribute('transform', `translate(${p[0]} ${p[1]})`); }
function vaar(p, klaar) {
  const g = p.g, kd = kader(g), n = plaats(p), v = T.pos && T.pos.kaart === zee(g) ? T.pos.p : null; T.pos = { kaart: zee(g), p: n };
  if (!v || Math.hypot(v[0] - n[0], v[1] - n[1]) < 5) { zetBoot(n); return na(200, klaar); }
  const sp = $('.rv-spoor'), mx = (v[0] + n[0]) / 2 + (n[1] - v[1]) * .18, my = (v[1] + n[1]) / 2 - (n[0] - v[0]) * .18; sp.setAttribute('d', `M${v[0]} ${v[1]}Q${mx} ${my} ${n[0]} ${n[1]}`);
  if (rustig()) { zetBoot(n); return na(200, klaar); }
  const L = sp.getTotalLength(), duur = 600 + 800 * Math.min(1, L / kd[2]), t0 = performance.now(), w = W;
  const lus = t => { if (w !== W || !C.open()) return; const f = Math.min(1, Math.max(0, t - t0) / duur), z = f < .5 ? 2 * f * f : 1 - (2 - 2 * f) ** 2 / 2, q = sp.getPointAtLength(L * z); zetBoot([q.x, q.y]); if (f < 1) requestAnimationFrame(lus); else klaar(); };
  requestAnimationFrame(lus);
}
const vragen = () => T.rij.filter(s => !s.intro);
const stand = () => `<div class="rv-stand ${vragen().length > 22 ? 'veel' : ''}" role="img" aria-label="Vraag ${Math.min(T.klaar + 1, vragen().length)} van ${vragen().length}">${vragen().map((s, i) => `<i class="${i < T.klaar ? (s.goed ? 'goed' : 'gehad') : i === T.klaar ? 'nu' : ''}"></i>`).join('')}</div>`;
function keuzes(p) {
  const anders = f => schud([...new Set(p.g.lijst.filter(f).map(q => q.n))].filter(n => n !== p.n)), zelfde = anders(q => q.soort === p.soort), rest = anders(q => q.soort !== p.soort).filter(n => !zelfde.includes(n));
  return schud([p.n, ...zelfde.concat(rest).slice(0, 3)]);
}
function stop() {
  const s = T.rij[T.nr], p = s.p; s.vorm = s.vorm || vormVoor(s); s.poging = 0; s.hint = 0; s.inv = '';
  const vraag = s.vorm === 'intro' ? `Dit is ${WAT[p.soort]} <b>${p.n}</b>.` : s.vorm === 'wijs' ? `Vaar naar ${WAT[p.soort]} <b>${p.n}</b>.` : VRAAG[p.soort];
  const uit = s.vorm === 'intro' ? `${p.hint} Tik op de kaart om er aan te leggen.` : s.vorm === 'wijs' ? 'Tik op de goede plek op de kaart.' : s.vorm === 'typ' ? 'Typ de naam.' : '';
  const onder = s.vorm === 'kies' ? `<div class="keuze-knoppen rv-keuze">${keuzes(p).map(n => `<button class="keuze-knop" data-n="${n}">${n}</button>`).join('')}</div>` : s.vorm === 'typ' ? `<div class="rv-typ"><output aria-live="off"></output></div>${C.letterbord()}` : '';
  C.body.innerHTML = `<div class="rv rv-vaart ${s.vorm}"><div class="rv-kaart">${kaartSvg(p, s.vorm)}</div><div class="rv-paneel">${stand()}<div class="rv-vraag">${voorKnop()}<p class="rv-zin">${vraag}</p>${uit ? `<p class="rv-uit">${uit}</p>` : ''}</div>
    <p class="terugkoppeling" aria-live="polite"></p><div class="rv-onder">${onder}</div>${s.vorm === 'intro' ? '' : '<div class="rv-hulp"><button class="knop knop-klein knop-licht" data-hint>Geef een hint</button><button class="knop knop-klein knop-licht" data-weetniet>Ik weet het niet</button></div>'}</div></div>`;
  koppelVoor((vraag + ' ' + uit).replace(/<[^>]+>/g, ''));
  if (T.pos && T.pos.kaart === zee(p.g)) zetBoot(T.pos.p); else { const kd = kader(p.g); T.pos = { kaart: zee(p.g), p: [kd[0] + kd[2] * .1, kd[1] + kd[3] * .2] }; zetBoot(T.pos.p); }
  if (s.vorm === 'intro') { doel(p); label(p); } else if (s.vorm !== 'wijs') { doel(p); vaar(p, () => {}); }
  $('.rv-svg').addEventListener('click', tik);
  if (s.vorm !== 'intro') { $('[data-hint]').addEventListener('click', hint); $('[data-weetniet]').addEventListener('click', () => { if (T.fase === 'vraag') fout('', true); }); }
  alle('.rv-keuze .keuze-knop').forEach(b => b.addEventListener('click', () => { if (T.fase !== 'vraag' || b.disabled) return; if (b.dataset.n === p.n) { b.classList.add('goed'); goed(); } else { b.classList.add('fout'); b.disabled = true; fout('Dat is het niet.'); } }));
  alle('.letter').forEach(b => b.addEventListener('click', () => letter(b.dataset.l))); if (s.vorm === 'typ') toonInv();
}
const zeg = (html, cls) => { const e = $('.terugkoppeling'); if (e) { e.className = 'terugkoppeling ' + cls; e.innerHTML = html; } };
function hint() {
  if (T.fase !== 'vraag') return; const s = T.rij[T.nr], p = s.p; s.hint++; s.hulp = true;
  const n = p.n.replace(/[^A-Za-zÀ-ÿ]/g, '').length, eerste = `Het begint met een <b>${p.n.startsWith('IJ') ? 'IJ' : p.n[0]}</b>${s.vorm === 'typ' ? ` en heeft ${n} letters` : ''}.`;
  const steun = plat(p.hint).includes(plat(p.n)) ? 'Kijk goed waar het bootje ligt.' : p.hint; // de naam zelf niet verklappen
  zeg(s.vorm === 'wijs' ? p.hint : s.hint === 1 ? eerste : eerste + ' ' + steun, 'uitleg');
}
function tik(ev) {
  if (T.fase !== 'vraag') return; const s = T.rij[T.nr], p = s.p; if (s.vorm !== 'wijs' && s.vorm !== 'intro') return;
  const m = $('.rv-svg').getScreenCTM(); if (!m) return; const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()), e = eenheid(kader(p.g));
  if (s.vorm === 'intro') { // kennismaken: aanleggen en door
    T.fase = 'klaar'; C.geluid.plop(); return vaar(p, () => { zeg(`Je ligt bij ${p.n}. Onthoud deze plek, je komt er zo weer langs.`, 'goed'); verderKnop('Vaar verder', volgende); });
  }
  const [ok, wat] = raak(p, q.x, q.y, e); if (ok) return goed();
  $('.rv-doel').innerHTML = `<g class="rv-mis" transform="translate(${q.x} ${q.y}) scale(${e})"><path d="M-14 -14L14 14M14 -14L-14 14"/></g>`;
  fout(wat && wat.n !== p.n ? `Dat is ${wat.n}.` : 'Daar ligt het niet.');
}
/* typen: wordt vanzelf nagekeken. Zolang hij nog op weg is naar het goede woord, gebeurt er niets. */
function letter(l) {
  const s = T && T.rij[T.nr]; if (!s || s.vorm !== 'typ' || T.fase !== 'vraag') return;
  if (l === 'weg') s.inv = s.inv.slice(0, -1); else if (s.inv.length < 24) s.inv += l;
  toonInv(); clearTimeout(T.klok); const p = s.p, t = plat(s.inv), namen = [p.n, ...p.alt].map(plat), lang = namen[0].length; if (!t) return;
  if (namen.includes(t)) return goed();
  if (namen.some(x => x.startsWith(t))) return;
  const ander = p.g.lijst.some(q => plat(q.n) === t), bijna = !ander && namen.some(x => x.length >= 5 && lev(x, t) <= (x.length >= 9 ? 2 : 1));
  if (!ander && t.length < lang && !(bijna && t.length === lang - 1)) return;
  const w = W; T.klok = setTimeout(() => { if (w !== W || !C.open() || T.fase !== 'vraag') return; if (bijna) return goed(true); s.inv = ''; toonInv(); fout(ander ? 'Die plek ligt ergens anders.' : 'Dat is het niet.'); }, t.length < lang ? 3500 : bijna ? 1500 : 2000);
}
function toonInv() { const o = $('.rv-typ output'), v = T.rij[T.nr].inv; if (o) o.textContent = v ? hoofd(v) : ''; }
function verderKnop(t, f) { const o = $('.rv-onder'), h = $('.rv-hulp'); if (h) h.remove(); o.innerHTML = `<button class="knop knop-oranje rv-verder">${t}</button>`; o.firstChild.addEventListener('click', f); o.firstChild.focus({ preventScroll: true }); $('.rv-paneel').scrollTop = 1e4; }
function goed(bijna) {
  const s = T.rij[T.nr], p = s.p, r = C.rv(), b = box(r, p.i), eerste = !s.poging && !s.hulp; T.fase = 'klaar'; clearTimeout(T.klok);
  const zelfdeDag = geleden(r, p.i, T.dag) === 0 && b >= 2; // op één dag groeit een plek niet door tot 'kent hij goed'
  zet(r, p.i, eerste && !zelfdeDag ? (b < 0 && T.sp === 'finn' && p.g.kaart === NL ? 2 : Math.min(5, Math.max(0, b) + 1)) : Math.max(1, b), T.dag);
  geteld(s, eerste); if (eerste) { r.g++; s.goed = true; } r.dag = T.dag; T.klaar++; C.geluid.goed(); C.energie(1);
  doel(p, 'ok'); label(p); zeg(bijna ? `Goed. Je schrijft het zo: <b>${p.n}</b>.` : `Goed, dit is <b>${p.n}</b>.`, 'goed');
  const door = () => verderKnop(doorTekst(), volgende); if (s.vorm === 'wijs') vaar(p, door); else door();
}
function fout(t, geef) {
  const s = T.rij[T.nr], p = s.p, r = C.rv(); s.poging++; C.geluid.bijna();
  if (s.poging < 2 && !geef) return zeg(`${t} ${s.vorm === 'wijs' ? p.hint : 'Probeer het nog een keer.'}`, 'bijna');
  T.fase = 'klaar'; clearTimeout(T.klok); zet(r, p.i, Math.max(0, box(r, p.i) - 2), T.dag); r.dag = T.dag; T.klaar++; geteld(s, false);
  // dezelfde plek komt twee stops later nog eens langs, in een makkelijkere vorm
  if (!s.her) T.rij.splice(Math.min(T.rij.length, T.nr + 3), 0, { p, her: true, vorm: s.vorm === 'typ' || p.soort === 'groep' ? 'kies' : 'wijs' });
  C.bewaar(); alle('.rv-keuze .keuze-knop').forEach(b => { b.disabled = true; });
  doel(p, 'ok'); label(p); zeg(`${t} Hier ligt <b>${p.n}</b>. ${p.hint}`, 'uitleg'); const door = () => verderKnop(doorTekst(), volgende); if (s.vorm === 'wijs') vaar(p, door); else door();
}
const doorTekst = () => (T.nr >= T.rij.length - 1 ? 'Bekijk je uitslag' : 'Vaar verder');

/* ---------- vissen ---------- */
const wzin = t => { $('.rv-balk .rv-zin').innerHTML = t; };
/* na de hele ronde: hoeveel had hij in één keer goed? Vanaf 75% mag hij één keer vissen. */
function uitslag() {
  const over = visOver(C.rv(), T.dag), g = aantalGoed(), mag = g >= nodig() && over > 0; if (!mag) rondAf();
  einde(g >= nodig() ? (over ? 'Dat is genoeg, dus je mag vissen.' : 'Knap gevaren. Je hebt vandaag al drie keer gevist, morgen bijten ze weer.') : `Vanaf ${nodig()} goed mag je vissen. Vaar nog een tocht, dan ken je er vast meer.`, mag);
}
function gaVissen() { const l = T.t.g.flatMap(g => g.lijst), g = l.filter(p => !T.mis.includes(p)); vissen(kies(g.length ? g : l)); }
function vissen(p) {
  W++; T.fase = 'vis'; const r = C.rv(), l = waterVan(p).map(k => V[k]), gewoon = l.filter(v => !v.reus), reus = l.filter(v => v.reus);
  const maak = v => ({ v, cm: Math.round(v.min + (v.max - v.min) * Math.random() ** 1.35) }), keus = schud(gewoon).concat(schud(gewoon)).slice(0, 3).map(maak);
  if (reus.length && (Math.random() < .1 + r.z * .012 || r.z >= 14)) keus.push(maak(kies(reus)));
  F = { stap: 'kies', keus: schud(keus), houd: false };
  C.body.innerHTML = `<div class="rv rv-water"><div class="rv-tafereel">${F.keus.map((k, i) => `<button class="rv-schim" data-s="${i}" aria-label="Een ${k.v.reus ? 'heel grote' : k.cm > 50 ? 'grote' : 'kleine'} schaduw" style="--b:${k.v.reus ? 27 : r2(8 + k.cm * .12)}%;--x:${[6, 36, 60, 20][i]}%;--y:${[52, 68, 48, 82][i]}%;--d:${-i * 1.7}s"><img src="assets/vis_${k.v.k}.webp" alt=""></button>`).join('')}<div class="rv-lijn"></div><div class="rv-dobber"></div><img class="rv-hengel" src="assets/rv_hengel.webp" alt=""></div>
    <div class="rv-balk"><p class="rv-zin" aria-live="polite">Tik op een schaduw in het water.</p><div class="rv-meter" hidden><div>Vis<span class="rv-m vis"><i></i></span></div><div>Lijn<span class="rv-m lijn"><i></i></span></div><button class="knop knop-oranje rv-haal">Houd vast</button></div></div></div>`;
  alle('.rv-schim').forEach(b => b.addEventListener('click', () => gooi(b)));
}
function gooi(b) {
  if (F.stap !== 'kies') return; F.stap = 'wacht'; F.vis = F.keus[+b.dataset.s]; b.classList.add('ik');
  const a = $('.rv-tafereel').getBoundingClientRect(), q = b.getBoundingClientRect(), d = $('.rv-dobber'); F.x = q.left - a.left + q.width * .12; F.y = q.top - a.top + q.height * .4;
  alle('.rv-schim:not(.ik)').forEach(e => { e.classList.add('weg'); e.disabled = true; });
  d.style.left = F.x + 'px'; d.style.top = F.y + 'px'; d.classList.add('er'); C.geluid.plop(); wzin('Stil wachten tot de dobber duikt.'); lijn(F.x, F.y);
  na(900 + Math.random() * 1100, () => { F.stap = 'beet'; d.classList.add('duikt'); C.geluid.kist(); wzin('<b>Beet.</b> Houd vast om in te halen. Is de lijn rood? Laat dan even los.'); $('.rv-meter').hidden = false; requestAnimationFrame(() => haal(b)); });
}
function lijn(x, y) { const t = $('.rv-tafereel').getBoundingClientRect(), q = $('.rv-hengel').getBoundingClientRect(), x0 = q.left - t.left + q.width * .08, y0 = q.top - t.top + q.height * .06; $('.rv-lijn').style.cssText = `left:${x0}px;top:${y0}px;width:${Math.hypot(x - x0, y - y0)}px;transform:rotate(${Math.atan2(y - y0, x - x0)}rad);opacity:1`; }
function haal(b) {
  const zwaar = F.vis.v.reus ? 1 : Math.min(.75, F.vis.cm / 110), kn = $('.rv-haal'), w = W, bv = $('.rv-m.vis i'), bl = $('.rv-m.lijn i'), t = $('.rv-tafereel').getBoundingClientRect(), d = $('.rv-dobber');
  let v = 12, s = 20, vorig = performance.now(), ruk = 0, zin = 0;
  F.aan = () => { F.houd = true; kn.classList.add('in'); }; F.uit = () => { F.houd = false; kn.classList.remove('in'); };
  kn.addEventListener('pointerdown', e => { if (e.button > 0) return; e.preventDefault(); F.aan(); }); kn.addEventListener('contextmenu', e => e.preventDefault());
  const lus = nu => {
    if (w !== W || !C.open() || F.stap !== 'beet') return; const dt = Math.min(50, Math.max(0, nu - vorig)) / 1000; vorig = nu;
    if (ruk > 0) ruk -= dt; else if (Math.random() < dt * (.25 + zwaar * .5)) ruk = .6; // af en toe trekt de vis hard
    if (F.houd) { v += dt * (30 - zwaar * 12); s += dt * (26 + zwaar * 22 + (ruk > 0 ? 34 : 0)); } else { v -= dt * (2 + zwaar * 3); s -= dt * 62; }
    v = Math.max(5, v); s = Math.max(0, s);
    if (s >= 100) { v = Math.max(5, v - 14); s = 45; C.geluid.bijna(); zin = nu; wzin('De vis schiet een stukje weg. Laat los als de lijn rood is.'); F.uit(); }
    else if (zin && nu - zin > 2600) { zin = 0; wzin('Houd vast. Laat even los als de lijn rood is.'); }
    bv.style.width = Math.min(100, v) + '%'; bl.style.width = s + '%'; bl.className = s > 72 ? 'rood' : s > 48 ? 'geel' : ''; F.v = v; F.s = s;
    const f = v / 100 * .8, X = F.x + (t.width * .78 - F.x) * f, Y = F.y + (t.height * .5 - F.y) * f + (ruk > 0 ? Math.sin(nu / 28) * 5 : 0); d.style.left = X + 'px'; d.style.top = Y + 'px'; b.style.transform = `translate(${X - F.x}px, ${Y - F.y}px)`; lijn(X, Y);
    if (v >= 100) return vangst(); requestAnimationFrame(lus);
  };
  requestAnimationFrame(lus);
}
function vangst() {
  W++; F.stap = 'klaar'; const { v, cm } = F.vis, r = C.rv(), [a, oud] = r.vis[v.i] || [0, 0], eerste = !a, m = 1 + (cm > 45 ? 1 : 0) + (eerste ? 2 : 0) + (v.reus ? 5 : 0);
  r.vis[v.i] = [Math.min(9999, a + 1), Math.max(oud, cm)]; r.z = v.reus ? 0 : Math.min(99, r.z + 1); T.vis = { v, cm }; if (r.vd !== T.dag) { r.vd = T.dag; r.vn = 0; } r.vn++; rondAf(); C.geluid.samen(); C.munten(m);
  const kop = v.reus ? 'Een reuzenvis' : eerste ? 'Nieuw in je vissenboek' : cm > oud ? 'Je grootste tot nu toe' : '';
  $('.rv-water').insertAdjacentHTML('beforeend', `<div class="rv-dek"><div class="rv-vangst ${v.reus ? 'reus' : ''}">${kop ? `<p class="rv-kop">${kop}</p>` : ''}<img src="assets/vis_${v.k}.webp" alt=""><b>Een ${v.k} van ${cm} cm</b><p>${v.feit}</p><p>Je krijgt ${m} ${m === 1 ? 'munt' : 'munten'}.</p><button class="knop knop-groen">Zet hem terug en vaar naar de haven</button></div></div>`);
  const kn = $('.rv-vangst .knop'); setTimeout(() => { if (kn.isConnected) kn.focus({ preventScroll: true }); }, 500); kn.addEventListener('click', () => { W++; const o = visOver(C.rv(), T.dag); einde(o ? `Na een goede tocht mag je vandaag nog ${o} keer vissen.` : 'Dit was je derde keer vissen vandaag. Varen mag altijd.', false); });
}
const metSoort = p => p.n + (T.t.g.some(g => g.lijst.some(q => q !== p && q.n === p.n)) ? ` (${p.soort === 'hoofdstad' ? 'stad' : p.soort})` : '');
function einde(rest, mag) {
  W++; T.fase = 'einde'; C.bewaar(); const t = T.t, x = T.vis;
  const zin = `Je had <b>${aantalGoed()} van de ${T.tot}</b> plekken in één keer goed. ${x ? `En je ving een ${x.v.k} van ${x.cm} cm. ` : ''}${rest}`;
  C.body.innerHTML = `<div class="rv rv-haven"><div class="rv-kolom rv-einde"><h3>Je bent terug in de haven</h3>${voorKnop()}<p class="rv-zin">${zin}</p>
    ${x ? `<div class="rv-emmer"><img src="assets/vis_${x.v.k}.webp" alt="${x.v.k}" style="width:${x.v.reus ? 170 : Math.round(70 + x.cm * .5)}px"></div>` : ''}${T.mis.length ? `<p class="rv-uit">Kijk hier nog eens naar: <b>${T.mis.map(metSoort).join(', ')}</b>.</p>` : ''}
    <div class="rv-knoppen">${mag ? '<button class="knop knop-oranje" data-vis>Ga vissen</button>' : '<button class="knop knop-oranje" data-nog>Nog een tocht</button><button class="knop knop-licht" data-haven>Kies een ander water</button><button class="knop knop-licht" data-uit>Terug naar de boerderij</button>'}</div></div></div>`;
  C.body.scrollTop = 0; koppelVoor(zin.replace(/<[^>]+>/g, '')); if (mag) { $('[data-vis]').addEventListener('click', gaVissen); return; }
  $('[data-haven]').addEventListener('click', haven); $('[data-uit]').addEventListener('click', () => C.sluit());
  $('[data-nog]').addEventListener('click', () => { const l = tochten(C.rv(), C.speler(), C.dag()).l; start(l.find(x => x.id === t.id) || l[0]); });
}
['pointerup', 'pointercancel', 'blur'].forEach(n => window.addEventListener(n, () => { if (F && F.uit) F.uit(); }));
window.addEventListener('keydown', e => {
  if (!C || !T || !C.open() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (T.fase === 'vis') { if (F.stap === 'beet' && F.aan && [' ', 'Enter'].includes(e.key)) { e.preventDefault(); F.aan(); } return; }
  const s = T.rij[T.nr]; if (T.fase !== 'vraag' || !s || s.vorm !== 'typ') return;
  if (e.key === 'Backspace') { e.preventDefault(); letter('weg'); } else if (/^[a-zA-ZÀ-ÿ' -]$/.test(e.key)) { e.preventDefault(); letter(e.key.toLowerCase()); }
});
window.addEventListener('keyup', e => { if (F && F.uit && [' ', 'Enter'].includes(e.key)) F.uit(); });

/* ---------- op de boerderij en in het ouderscherm ---------- */
function kaartje(r, sp, wacht) {
  const n = r.vis.filter(v => v && v[0]).length;
  return { roept: !r.keer, html: `<span class="rv-plaat" aria-hidden="true"><img src="assets/rv_boot.webp" alt=""></span><span class="bh-tekst"><span class="plek-naam">De rivier</span><span class="geb-stand">${wacht ? 'Open na je dagmissie' : n ? `${n} van ${VIS.length} riviervissen gevangen` : 'Vaar over de kaart en vang vis'}</span></span>` };
}
function ouderTekst(t, sp, naam, datum) {
  const r = lees(t), uit = `<p class="klein">Een tocht is een hele kaart: elke plek komt één keer langs, in een steeds andere volgorde. Hij wijst de plek aan, kiest uit vier namen of typt de naam. Heeft hij minstens 75% in één keer goed zonder hint, dan mag hij één keer vissen, met een maximum van drie keer per dag. Wat fout gaat, komt in dezelfde tocht nog een keer terug, maar telt dan niet mee. Stopt hij halverwege, dan kan hij later verder varen. Topografie telt niet mee voor de Cito-niveaus. ${sp === 'finn' ? 'Hij begint bij de provincies en gaat stap voor stap door Nederland. Direct daaronder staat de tocht voor zijn toets: tot en met 6 januari Benelux en Duitsland, daarna tot en met 13 januari Frankrijk. Kent hij Nederland, dan raadt het spel die tochten als eerste aan.' : 'Een volgend onderdeel gaat open als hij ongeveer vier van de vijf plekken van het vorige onderdeel een beetje kent.'}</p>`;
  const regels = ORDE[sp].filter(g => deel(r, g.lijst, 0)).map(g => {
    const zwak = g.lijst.filter(p => [0, 1].includes(box(r, p.i))).map(p => p.n + (p.soort === 'stad' && g.lijst.some(q => q !== p && q.n === p.n) ? ' (stad)' : ''));
    return `<p><b>${g.naam}: ${deel(r, g.lijst, 3)} van ${g.lijst.length} kent hij goed.</b> ${deel(r, g.lijst, 0)} van ${g.lijst.length} al geoefend.${zwak.length ? ` Nog lastig of pas geleerd: ${zwak.join(', ')}.` : ''}</p>`;
  }).join('');
  if (!regels) return `<p>${naam} heeft nog niet op de rivier gevaren. Tik onder de gebouwen op De rivier om te beginnen.</p>${uit}`;
  return `${regels}<p>${naam} maakte <b>${r.keer} hele ${r.keer === 1 ? 'tocht' : 'tochten'}</b>${r.dag ? ` en voer het laatst op ${datum(r.dag)}` : ''}. Hij gaf <b>${r.g} antwoorden</b> in één keer goed.</p><p class="klein">Goed kennen betekent dat hij het op meer dan één dag goed had.</p>${uit}`;
}
window.MV_RIVIER = { nieuw, lees, tekst, kaartje, ouderTekst, open: ctx => { C = ctx; haven(); }, PLEKKEN, plaats, raak, kader,
  toestand: () => {
    if (!T || !C.open()) return null; const s = T.rij[T.nr], svg = $('.rv-svg'); let xy = null;
    if (s && svg) { const q = new DOMPoint(...plaats(s.p)).matrixTransform(svg.getScreenCTM()); xy = [q.x, q.y]; }
    return { fase: T.fase, nr: T.nr, van: T.rij.length, vorm: s && s.vorm, plek: s && s.p.n, groep: s && s.p.g.k, xy, vis: T.fase === 'vis' ? { stap: F.stap, s: F.s, v: F.v } : null, gevangen: T.vis ? 1 : 0, goed: aantalGoed(), tot: T.tot };
  } };
})();
