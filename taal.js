/* De Mistvallei: taalonderdelen. Zelfde vorm als reken.js:
   { naam, klus, img, uitlegKort, soorten[6], maak(niv, soort, ctx) } */
(function () {
'use strict';
const D = window.MV_TAALDATA, TN = window.MV_TAALNIV; // TN: indeling en vraagmakers uit niveau_taal.js
const niveaus = t => { const l = t.map(x => x.split(' ')), s = l.slice(1); s[-1] = l[0]; return s; };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const K = l => l[Math.floor(Math.random() * l.length)];
const schud = l => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hoofd = s => s.charAt(0).toUpperCase() + s.slice(1);
const slug = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]/gi, '').toLowerCase();
let dwing = null, laatste = null; // dwing: dit woord moet terugkomen; laatste: het woord van de laatst gemaakte vraag
const recent = {}; // per onderdeel: laatst gebruikte items, zodat ze niet steeds terugkomen
function vers(key, lijst, id = x => x, max = 12) {
  const r = recent[key] || (recent[key] = []);
  const terug = dwing != null && lijst.find(x => id(x) === dwing);
  if (terug) { laatste = dwing; r.push(dwing); return terug; }
  let kandidaten = lijst.filter(x => !r.includes(id(x)));
  if (!kandidaten.length) kandidaten = lijst;
  const nw = window.MV_NIEUW, soort = key.slice(0, 2), onbekend = nw ? kandidaten.filter(x => nw.isNieuw(soort + ':' + id(x))) : []; // nieuwe opgaven gaan voor, met af en toe een bekende ertussen
  const x = K(onbekend.length && Math.random() < .7 ? onbekend : kandidaten); if (nw) nw.gezien(soort + ':' + id(x)); laatste = id(x); r.push(id(x)); if (r.length > Math.min(max, Math.floor(lijst.length * .7))) r.shift();
  return x;
}
const vet = (zin, w) => { // het woord dik maken, ook als het vervoegd in de zin staat
  for (const begin of [w.length > 5 ? w.replace(/(en|n)$/, '') : w, w.slice(0, Math.ceil(w.length / 2))]) { const r = new RegExp('(?<!\\p{L})' + begin + '\\p{L}*', 'iu'); if (r.test(zin)) return zin.replace(r, m => `<b>${m}</b>`); }
  return zin;
};
const gat = (zin, w) => zin.replace(new RegExp(w.replace(/[.*+?^${}()|[\]\\']/g, '\\$&'), 'i'), '<span class="gat">…</span>');

/* ---------------- SPELLING ---------------- */
function categorieVoor(niv, alleenDictee) {
  const c = D.SPELLING.filter(c => c.niv <= niv && (!alleenDictee || c.dictee));
  if (dwing != null) { const t = D.SPELLING.find(x => x.items.some(i => i.w === dwing)); if (t) return t; } // een herhaalwoord blijft altijd te vinden, ook als de indeling verandert
  // nieuwere categorieën vaker
  const nw = window.MV_NIEUW, gewogen = []; c.forEach(x => { const w = (x.niv >= niv - 1 ? 3 : 1) * (nw && x.items.some(i => nw.isNieuw('sp:' + i.w)) ? 2 : 1); for (let i = 0; i < w; i++) gewogen.push(x); });
  return K(gewogen);
}
function kiesVraag(c, it) {
  const keuzes = schud([it.w, ...it.fout.slice(0, 2)]);
  return { soort: 'kies', tekst: 'Welk woord is goed geschreven?', som: gat(it.zin, it.w), keuzes, ant: it.w, uitleg: c.uitleg + ` Het is <b>${it.w}</b>.`, cat: c.k };
}
function wwTT(niv) {
  let kandidaten = D.WW.filter(w => (D.WW_ZIN[w[0]] || []).length && (w[0] === dwing || TN.wwNiv.ww(w, niv))); if (niv >= 4 && dwing == null && Math.random() < .65) kandidaten = kandidaten.filter(w => /d$/.test(w[0]));
  const [stam] = vers('ww', kandidaten, w => w[0]);
  const rest = K(D.WW_ZIN[stam]);
  const vorm = K(['ik', 'jij', 'hij', 'naam', 'hij']);
  const naam = K(['Lisa', 'Finn', 'Tijs', 'Opa Sjors', 'De boer']);
  const metT = stam.endsWith('t') ? stam : stam + 't';
  let zin, ant, uitleg;
  if (vorm === 'ik') { ant = stam; zin = `Ik ___ ${rest}.`; uitleg = `Bij "ik" schrijf je alleen de stam: ik ${stam}.`; }
  else if (vorm === 'jij') { ant = metT; zin = `Jij ___ ${rest}.`; uitleg = `Bij "jij" (voor het werkwoord) komt er een t achter de stam: jij ${metT}. Denk aan "jij loopt".`; }
  else if (vorm === 'hij' || vorm === 'naam') { const o = vorm === 'naam' ? naam : K(['Hij', 'Zij']); ant = metT; zin = `${o} ___ ${rest}.`; uitleg = `Bij hij, zij of een naam komt er een t achter de stam: ${/^(Hij|Zij)$/.test(o) ? o.toLowerCase() : o} ${metT}. Denk aan "lopen": hij loopt.`; }
  const begin = zin.startsWith('___');
  const opties = new Set([stam, metT]);
  if (stam.endsWith('d')) opties.add(stam.slice(0, -1) + 't'); else if (stam.endsWith('t')) { opties.add(stam + 't'); opties.add(stam + 'd'); } else opties.add(stam + 'd');
  const keuzes = schud([...opties].slice(0, 3)).map(x => begin ? hoofd(x) : x);
  return { soort: 'ww', tekst: 'Welk woord hoort op de puntjes?', som: zin.replace('___', '<span class="gat">…</span>'), keuzes, ant: begin ? hoofd(ant) : ant, uitleg };
}
function wwVT(niv) {
  const zwak = D.WW.filter(w => /(t|d)e$/.test(w[2]) && (w[0] === dwing || TN.wwNiv.wwvt(w, niv)) && (D.WW_ZIN[w[0]] || []).length);
  const [stam, inf, vt] = vers('wwvt', zwak, w => w[0]);
  const rest = K(D.WW_ZIN[stam]);
  const fout1 = vt.endsWith('dde') ? vt.slice(0, -3) + 'de' : vt.endsWith('tte') ? vt.slice(0, -3) + 'te' : vt.endsWith('te') ? vt.slice(0, -2) + 'de' : vt.slice(0, -2) + 'te';
  const fout2 = vt.endsWith('de') && !vt.endsWith('dde') ? vt.slice(0, -2) + 'dde' : vt.endsWith('te') && !vt.endsWith('tte') ? vt.slice(0, -2) + 'tte' : vt.slice(0, -1);
  const keuzes = schud([...new Set([vt, fout1, fout2])]);
  const lett = stam.slice(-1);
  return { soort: 'wwvt', tekst: 'Gisteren gebeurde het al. Welk woord is goed?', som: `Gisteren <span class="gat">…</span> ik ${rest}.`, keuzes, ant: vt, uitleg: `Kijk naar de laatste letter van de stam "${stam}"${['f', 's'].includes(lett) && inf.match(/(v|z)en$/) ? ' (let op: van het hele werkwoord ' + inf + ')' : ''}. Zit die in 't kofschip (t, k, f, s, ch, p), dan krijg je -te. Anders -de. Dus: ik ${vt}.` };
}
function wwVD() {
  const lijst = D.WW.filter(w => /[td]$/.test(w[3]) && !/en$/.test(w[3]) && (D.WW_ZIN[w[0]] || []).length);
  const [stam, inf, vt, vd] = vers('wwvd', lijst, w => w[0]);
  const rest = K(D.WW_ZIN[stam]);
  const fout = vd.endsWith('d') ? vd.slice(0, -1) + 't' : vd.slice(0, -1) + 'd';
  const fout2 = vd.endsWith('d') ? vd + 't' : vd + 'd';
  return { soort: 'wwvd', tekst: 'Welk woord is goed?', som: `Ik heb ${rest} <span class="gat">…</span>.`, keuzes: schud([vd, fout, fout2]), ant: vd, uitleg: `Maak het woord langer: de verleden tijd is "${vt}". Hoor je daar een d, schrijf dan een d. Hoor je een t, schrijf een t. Dus: ik heb ${vd}.` };
}
function meervoudUitleg(ev, mv) {
  const kort = /([bcdfgklmnprstvz])\1(en|eren)$/.test(mv) && !/(aa|ee|oo|uu)/.test(ev);
  const lang = /(aa|ee|oo|uu)/.test(ev) && !/(aa|ee|oo|uu)/.test(mv.slice(0, -2));
  if (kort) return `Het meervoud van ${ev} is ${mv}. De klank is kort, daarom verdubbel je de medeklinker.`;
  if (lang) return `Het meervoud van ${ev} is ${mv}. De klank is lang en staat aan het eind van een stukje, dan is één klinker genoeg.`;
  if (/[vz]en$/.test(mv) && /[fs]$/.test(ev)) return `Het meervoud van ${ev} is ${mv}. Als je het woord langer maakt, hoor je een ${mv.slice(-3, -2)}.`;
  if (mv === ev + 'en') return `Het meervoud van ${ev} is ${mv}. Je zet er -en achter, de rest van het woord blijft gelijk.`;
  if (mv === ev + 's') return `Het meervoud van ${ev} is ${mv}. Je zet er een s achter.`;
  return `Het meervoud van ${ev} is ${mv}. Dit meervoud moet je gewoon onthouden.`;
}
const TEKEN = { '.': '.  punt', '?': '?  vraagteken', '!': '!  uitroepteken', ',': ',  komma', ':': ':  dubbele punt', '"': '"  aanhalingsteken', "'": "'  apostrof", '-': '-  koppelteken', ')': ')  haakje', x: 'niets' };
// vooral zinnen van het eigen niveau, en soms een regel van eerder om hem vast te houden
const ltPool = (lijst, niv) => { const eigen = lijst.filter(z => z[0] === niv), lager = lijst.filter(z => z[0] < niv && z[0] >= niv - 2); return lager.length && Math.random() < .3 ? lager : eigen; };
const SPELLING = {
  naam: 'De brievenbus', klus: 'Postklus', img: 'brievenbus', uitlegKort: 'Spelling',
  soorten: niveaus(TN.spelling),
  maak(niv, soort) {
    if (soort === 'dictee') {
      const c = categorieVoor(niv, true), inge = c.items.filter(x => (window.MV_CLIPS || {})['d_' + slug(x.w)]), it = vers('sp', dwing != null || !inge.length ? c.items : inge, x => x.w, 30); // alleen woorden met een eigen opname
      if (dwing != null && inge.length && !inge.includes(it)) return kiesVraag(c, it);
      const v = { soort: 'dictee', tekst: 'Luister goed en schrijf het woord op.', som: gat(it.zin, it.w), invoer: 'letters', ant: it.w,
        spreek: `${it.w}. ${it.zin} ${it.w}.`, clip: 'd_' + slug(it.w), uitleg: c.uitleg + ` Het woord is <b>${it.w}</b>.`, cat: c.k };
      v.zonderStem = kiesVraag(c, it);
      return v;
    }
    if (soort === 'kies') { const c = categorieVoor(niv, false); return kiesVraag(c, vers('sp', c.items, x => x.w, 30)); }
    if (TN.WERK[soort]) return TN.WERK[soort](vers);
    if (soort === 'grammatica') return TN.grammatica(niv);
    if (soort === 'meervoud') {
      const [ev, mv] = vers('mv', D.MEERVOUD.filter(m => m[0] === dwing || (m[2] <= niv && m[2] >= niv - 2)), m => m[0]);
      return { soort: 'meervoud', tekst: 'Schrijf het meervoud op.', som: `één ${ev}, twee`, invoer: 'letters', ant: mv,
        uitleg: mv.includes("'") ? `Eindigt een woord op een klinker als a, o, u of y, dan krijgt het meervoud een apostrof: ${mv}.` : mv.includes('ë') ? `Bij ee of ie en dan -en krijg je een trema: ${mv}.` : meervoudUitleg(ev, mv) };
    }
    if (soort === 'leestekens' && (niv < 0 || Math.random() < .5)) { const [regel, goed, fout] = TN.ltDelen(niv); return { soort, tekst: 'Welke zin is helemaal goed geschreven?', keuzes: schud([goed, ...fout]), ant: goed, lang: true, uitleg: D.LT_REGEL[regel] }; }
    if (soort === 'teken' && (niv < 0 || Math.random() < .5)) { const [regel, , , zin, t, k] = TN.ltDelen(niv); return { soort, tekst: 'Wat hoort er op de open plek?', som: zin.replace('__', '<span class="gat gat-teken">&nbsp;</span>'), keuzes: schud([...k]).map(x => TEKEN[x]), ant: TEKEN[t], uitleg: `${t === '.' && niv < 1 ? 'Achter een gewone zin die iets vertelt, komt een punt.' : D.LT_REGEL[regel]} Dus: <b>${zin.replace('__', t)}</b>` }; }
    if (soort === 'leestekens') {
      const z = vers('lt', ltPool(D.LT_ZIN, niv), x => x[2], 30);
      return { soort: 'leestekens', nid: 'lt:' + z[2], tekst: 'Welke zin is helemaal goed geschreven?', keuzes: schud(z.slice(2)), ant: z[2], lang: true, uitleg: D.LT_REGEL[z[1]] };
    }
    if (soort === 'teken') {
      const z = vers('tk', ltPool(D.LT_TEKEN, niv), x => x[2], 24);
      return { soort: 'teken', nid: 'tk:' + z[2], tekst: 'Wat hoort er op de open plek?', som: z[2].replace('__', '<span class="gat gat-teken">&nbsp;</span>'), keuzes: schud([...z[4]]).map(t => TEKEN[t]), ant: TEKEN[z[3]],
        uitleg: `${D.LT_REGEL[z[1]]} Dus: <b>${z[2].replace('__', z[3] === 'x' ? '' : z[3])}</b>` };
    }
    if (soort === 'ww') return wwTT(niv);
    if (soort === 'wwvt') return wwVT(niv);
    return wwVD();
  },
};

/* ---------------- WOORDENSCHAT ---------------- */
function woordPool(niv) { if (dwing != null) return [-1, 0, 1, 2, 3, 4, 5].flatMap(n => D.WOORDEN[n]); const l = D.WOORDEN[niv].slice(); if (niv > -1) l.push(...D.WOORDEN[niv - 1].slice(0, 6)); return l; }
const WOORDEN = {
  naam: 'De molen', klus: 'Molenklus', img: 'molen', uitlegKort: 'Woordenschat',
  soorten: niveaus(TN.woorden),
  maak(niv, soort) {
    if (TN.WOORD[soort]) return TN.WOORD[soort](vers);
    if (soort === 'betekenis' || soort === 'welkwoord') {
      const pool = woordPool(niv), it = vers('wd', pool, x => x.w, 20);
      const anderen = schud(D.WOORDEN[niv].filter(x => x.w !== it.w)).slice(0, 3);
      const kaal = it.w.replace(/^(de|het) /, '');
      if (soort === 'betekenis') {
        return { soort, tekst: `Wat betekent <b>${kaal}</b> in deze zin?`, som: vet(it.zin, kaal), keuzes: schud([it.bet, ...anderen.map(x => x.bet)]), ant: it.bet, lang: true,
          uitleg: `${hoofd(kaal)} betekent: ${it.bet}. Lees de zin nog eens met die betekenis erin.` };
      }
      return { soort, tekst: `Welk woord betekent: <b>${it.bet}</b>?`, keuzes: schud([it.w, ...anderen.map(x => x.w)]), ant: it.w,
        uitleg: `${hoofd(it.w)} betekent ${it.bet}. Voorbeeld: ${it.zin}` };
    }
    if (soort === 'synoniem' || soort === 'tegendeel') {
      const pool = D.PAREN.filter(p => p[0] === dwing || (p[3] <= niv && p[3] >= niv - 2));
      const p = vers('pr' + soort, pool, x => x[0]);
      const goed = soort === 'synoniem' ? p[1] : p[2];
      const fout = schud(D.PAREN.filter(x => x[0] !== p[0] && x[3] <= niv + 1).map(x => soort === 'synoniem' ? x[2] : x[1]).filter(x => x !== goed && x !== p[0])).slice(0, 2);
      const keuzes = schud([goed, soort === 'synoniem' ? p[2] : p[1], ...fout].filter((x, i, a) => a.indexOf(x) === i)).slice(0, 4);
      if (!keuzes.includes(goed)) keuzes[0] = goed;
      return { soort, tekst: soort === 'synoniem' ? `Welk woord betekent ongeveer hetzelfde als <b>${p[0]}</b>?` : `Wat is het tegenovergestelde van <b>${p[0]}</b>?`, keuzes: schud(keuzes), ant: goed,
        uitleg: soort === 'synoniem' ? `${hoofd(p[0])} en ${goed} betekenen bijna hetzelfde. Het tegenovergestelde is ${p[2]}.` : `Het tegenovergestelde van ${p[0]} is ${goed}. ${hoofd(p[1])} betekent juist bijna hetzelfde.` };
    }
    // vooral uitdrukkingen rond het eigen niveau, soms een makkelijkere om hem vast te houden
    const alle = D.UITDRUKKINGEN, rond = alle.filter(u => u[2] <= niv + 1 && u[2] >= Math.min(niv - 1, 4)), lager = alle.filter(u => u[2] < niv - 1);
    const u = vers('ud', dwing != null ? alle : lager.length && Math.random() < .2 ? lager : rond, x => x[0], 30);
    const anders = schud(alle.filter(x => x[0] !== u[0] && x[2] <= Math.max(niv + 1, 3) && !(u[3] && x[3] === u[3])));
    const fout = []; for (const x of anders) if (fout.length < 3 && !(x[3] && fout.some(f => f[3] === x[3]))) fout.push(x);
    const uitleg = `"${hoofd(u[0])}" betekent: ${u[1]}. ${u[4] ? `Voorbeeld: ${u[4]}` : 'Een uitdrukking moet je niet letterlijk nemen.'}`;
    if (soort === 'welkeuitdr') return { soort, tekst: `Welke uitdrukking betekent: <b>${u[1]}</b>?`, keuzes: schud([u, ...fout]).map(x => x[0]), ant: u[0], lang: true, uitleg };
    return { soort: 'uitdrukking', tekst: `Wat betekent: <b>${u[0]}</b>?`, keuzes: schud([u, ...fout]).map(x => x[1]), ant: u[1], lang: true, uitleg };
  },
};

/* ---------------- BEGRIJPEND LEZEN ---------------- */
const LEZEN = { // soorten[-1] staat onder dit blok
  naam: 'De hooischuur', klus: 'Leesklus', img: 'hooischuur', uitlegKort: 'Begrijpend lezen',
  soorten: [['tekst'], ['tekst'], ['tekst'], ['tekst'], ['tekst'], ['tekst']],
  maak(niv, soort, ctx) {
    const sessie = (ctx && ctx.sessie) || {};
    if (!sessie.lees || !sessie.lees.rest.length) {
      // meestal een tekst van het eigen niveau, soms een van het niveau eronder; ongelezen teksten gaan voor
      const gelezen = (ctx && ctx.gelezen) || [], nr = t => D.TEKSTEN.indexOf(t);
      const eigen = D.TEKSTEN.filter(t => t.niv === niv), lager = D.TEKSTEN.filter(t => t.niv === niv - 1);
      const nieuw = l => l.filter(t => !gelezen.includes(nr(t)));
      let pool = lager.length && Math.random() < .25 && nieuw(lager).length ? lager : eigen;
      if (!nieuw(pool).length && nieuw(lager).length) pool = lager;
      let t;
      if (nieuw(pool).length) t = K(nieuw(pool));
      else { const oud = pool.slice().sort((a, b) => gelezen.indexOf(nr(a)) - gelezen.indexOf(nr(b))); t = K(oud.slice(0, 3)); } // alles gelezen: langst geleden eerst
      const g = gelezen.indexOf(nr(t)); if (g >= 0) gelezen.splice(g, 1); gelezen.push(nr(t));
      const aantal = Math.min(t.vragen.length, (ctx && ctx.perTekst) || 3);
      const idx = schud(t.vragen.map((_, i) => i)).slice(0, aantal).sort((a, b) => a - b);
      sessie.lees = { t, rest: idx };
    }
    const t = sessie.lees.t, i = sessie.lees.rest.shift();
    const [vraag, goed, ...rest] = t.vragen[i]; const uitleg = rest.pop();
    return { soort: 'tekst', leestekst: { titel: t.titel, tekst: t.tekst, stappen: t.stappen, tabel: t.tabel }, tekst: vraag, keuzes: schud([goed, ...rest]), ant: goed, lang: true, uitleg };
  },
};

/* ---------------- SNEL LEZEN (flitswoorden) ---------------- */
const KLINK = ['a', 'e', 'i', 'o', 'u'], LIJKT = { b: 'd', d: 'b', p: 'b', m: 'n', n: 'm', h: 'k', k: 'h', l: 't', t: 'l', r: 'n', v: 'w', w: 'v', s: 'z', z: 's', g: 'k', f: 'v', j: 'i' };
function lijktOp(w) {
  const opties = new Set();
  let poging = 0;
  while (opties.size < 3 && poging++ < 60) {
    const a = w.split(''); const t = R(0, 3);
    if (t === 0 && a.length > 3) { const i = R(1, a.length - 3); [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
    else if (t === 1) { const idx = a.map((c, i) => KLINK.includes(c) ? i : -1).filter(i => i >= 0); if (idx.length) { const i = K(idx); a[i] = K(KLINK.filter(k => k !== a[i])); } }
    else if (t === 2) { const idx = a.map((c, i) => LIJKT[c] ? i : -1).filter(i => i >= 0); if (idx.length) { const i = K(idx); a[i] = LIJKT[a[i]]; } }
    else { const i = R(1, a.length - 1); if (a.length > 4 && Math.random() < .5) a.splice(i, 1); else a.splice(i, 0, a[i - 1]); }
    const n = a.join(''); if (n !== w) opties.add(n);
  }
  return [...opties];
}
const SNEL = {
  naam: 'De tractorschuur', klus: 'Flitsklus', img: 'tractor', uitlegKort: 'Snel lezen', klusVragen: 6,
  soorten: niveaus(TN.snel),
  flitsStart: [1100, 900, 750, 600, 500, 420],
  maak(niv, soort) {
    if (soort === 'groep') return TN.groep(niv);
    const pool = dwing != null ? [-1, 0, 1, 2, 3, 4, 5].flatMap(n => D.FLITS[n]) : D.FLITS[niv].concat(niv > -1 ? D.FLITS[niv - 1] : []);
    const w = vers('fl', pool, x => x, 20);
    return { soort: 'flits', flits: w, tekst: 'Kijk goed. Welk woord zag je?', keuzes: schud([w, ...lijktOp(w)]), ant: w, uitleg: `Het woord was <b>${w}</b>. Kijk de volgende keer meteen naar het hele woord, van links naar rechts.` };
  },
};

/* ---------------- FOUTEN HERHALEN ----------------
   Elke vraag over één woord krijgt hid (het woord) en hniv (het niveau waarop hij gemaakt is).
   Met ctx.herhaal maakt een onderdeel opnieuw een vraag over dat woord. */
const HERHAAL = ['dictee', 'kies', 'meervoud', 'ww', 'wwvt', 'wwvd', 'betekenis', 'welkwoord', 'synoniem', 'tegendeel', 'uitdrukking', 'welkeuitdr', 'flits', 'wwvoor', 'wwsterk', 'wwbijv', 'voegsel', 'meerduidig'];
[SPELLING, WOORDEN, SNEL].forEach(o => {
  const maak = o.maak;
  o.maak = (niv, soort, ctx) => {
    laatste = null; dwing = ctx && ctx.herhaal != null ? ctx.herhaal : null;
    let v; try { v = maak(niv, soort, ctx); } finally { dwing = null; }
    if (laatste != null && HERHAAL.includes(v.soort)) { v.hid = laatste; v.hniv = niv; if (v.zonderStem) { v.zonderStem.hid = laatste; v.zonderStem.hniv = niv; } }
    return v;
  };
});

LEZEN.soorten[-1] = ['tekst']; SNEL.flitsStart[-1] = 1300;
window.MV_TAAL = { spelling: SPELLING, woorden: WOORDEN, lezen: LEZEN, snel: SNEL };
window.MV_TAALHULP = { schud, lijktOp, slug };
})();
