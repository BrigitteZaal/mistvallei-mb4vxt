/* De Mistvallei — oefenspel voor de Cito-toets (rekenen, taal, lezen) voor Tijs en Finn */
(() => {
'use strict';

const KOL = 7, RIJ = 8, N = KOL * RIJ;
const NIVEAUS = ['M5', 'E5', 'M6', 'E6', 'M7', 'E7']; NIVEAUS[-1] = 'E4'; // E4 staat onder M5, zodat de opgeslagen nummers van de andere niveaus blijven kloppen
const NIV_LIJST = [-1, 0, 1, 2, 3, 4, 5], NIV_LAAG = -1;
const SPELERS = {
  tijs: { naam: 'Tijs', groep: 5, start: 0, leeshulp: false },
  finn: { naam: 'Finn', groep: 7, start: 4, leeshulp: true },
};
let SID = 'tijs', SPELER = 'Tijs';

/* ---------- voorwerpen ---------- */
const KETENS = {
  zaad: { max: 5, namen: ['zaadje', 'spruitje', 'tarweplant', 'tarweschoof', 'gouden schoof'] },
  kip:  { max: 5, namen: ['ei', 'kuiken', 'kip', 'haan', 'gouden kip'] },
  munt: { max: 5, namen: ['koperen munt', 'zilveren munten', 'gouden munten', 'muntenbuidel', 'schatkist'], boven: 'juweel' }, // drie schatkisten worden een robijn
  juweel: { max: 4, samen: 2, namen: ['robijn', 'saffier', 'smaragd', 'diamant'] }, // bij edelstenen zijn er maar twee nodig
  wortel: { max: 5, namen: ['wortelzaad', 'wortelspruit', 'wortelplant', 'bos wortels', 'gouden wortel'] },
  koe:  { max: 5, namen: ['kalfje', 'jonge koe', 'melkkoe', 'stier', 'gouden koe'] },
  zon: { max: 5, namen: ['zonnepitten', 'kiemplantje', 'bloemknop', 'zonnebloem', 'gouden zonnebloem'] },
  schaap: { max: 5, namen: ['lammetje', 'jong schaap', 'schaap', 'ram', 'gouden schaap'] },
  mais: { max: 5, namen: ['maiskorrels', 'maisplantje', 'maisplant', 'maiskolf', 'gouden maiskolf'] },
  varken: { max: 5, namen: ['biggetje', 'jong varken', 'varken', 'beer', 'gouden varken'] },
  appel: { max: 5, namen: ['appelpitten', 'kiemplantje', 'jong appelboompje', 'appelboom', 'gouden appelboom'] },
};
const LETTER = { zaad: 'z', kip: 'k', munt: 'm', juweel: 'j', wortel: 'w', koe: 'c', zon: 'o', schaap: 'a', mais: 'i', varken: 'v', appel: 'e' }; // voor de opslag en het ontdekkingsboek
const ZAK = { zaadzak: 'zaad', wortelzak: 'wortel', hooibaal: 'koe', pittenpot: 'zon', voerbak: 'schaap', maismand: 'mais', voerton: 'varken', appelkrat: 'appel' }; // tik erop: kost energie, geeft iets nieuws
/* Land dat je met munten koopt. Nummer 0 is de eigen boerderij. 'goed' = goede antwoorden sinds het vorige stuk land. */
const LANDEN = [
  { k: 'thuis', naam: 'De boerderij', img: 'zaad3' },
  { k: 'wortel', naam: 'Het wortelveld', img: 'wortel4', prijs: 40, goed: 40, soort: 'wortel', zak: 'wortelzak', wat: 'Hier groeien wortels.' },
  { k: 'koe', naam: 'De koeienwei', img: 'koe3', prijs: 90, goed: 60, soort: 'koe', zak: 'hooibaal', wat: 'Hier komen koeien wonen.' },
  { k: 'zon', naam: 'Het zonnebloemenveld', kort: 'Zonnebloemen', img: 'zon4', prijs: 130, goed: 70, soort: 'zon', zak: 'pittenpot', wat: 'Hier groeien zonnebloemen.' },
  { k: 'schaap', naam: 'De schapenwei', img: 'schaap3', prijs: 170, goed: 80, soort: 'schaap', zak: 'voerbak', wat: 'Hier komen schapen wonen.' },
  { k: 'mais', naam: 'Het maisveld', img: 'mais4', prijs: 210, goed: 90, soort: 'mais', zak: 'maismand', wat: 'Hier groeit mais.' },
  { k: 'varken', naam: 'De varkenswei', img: 'varken3', prijs: 250, goed: 100, soort: 'varken', zak: 'voerton', wat: 'Hier komen varkens wonen.' },
  { k: 'appel', naam: 'De boomgaard', img: 'appel4', prijs: 300, goed: 110, soort: 'appel', zak: 'appelkrat', wat: 'Hier groeien appelbomen.' },
];
const LAND_MIST = 0; // stukken die nog helemaal in de mist liggen
/* Gebouwen: repareren met hout en steen. Een product is klaar na PRODUCT_GOED goede antwoorden.
   op = wat van het veld verdwijnt, bij = welk dier er moet zijn (blijft staan), e = energie, land = nummer van het land dat je nodig hebt */
const PRODUCT_GOED = 10;
const GEBOUWEN = [
  { k: 'bakkerij', naam: 'De bakkerij', hout: 8, steen: 6, doe: 'Bak', recepten: [
    { k: 'brood', naam: 'brood', een: 'een brood', prijs: 10, op: [['zaad', 3], ['kip', 1]] },
    { k: 'worteltaart', naam: 'worteltaart', een: 'een worteltaart', prijs: 18, land: 1, op: [['wortel', 3], ['kip', 1]] },
  ] },
  { k: 'kaasmakerij', naam: 'De kaasmakerij', hout: 14, steen: 12, doe: 'Maak', recepten: [
    { k: 'kaas', naam: 'kaas', een: 'een kaas', prijs: 15, land: 2, e: 3, op: [], bij: ['koe', 3] },
    { k: 'schapenkaas', naam: 'schapenkaas', een: 'een schapenkaas', prijs: 22, land: 4, e: 3, op: [], bij: ['schaap', 3] },
  ] },
];
/* De boomhut: vijf delen op volgorde, daarna kleuren en spullen. Volgorde nooit veranderen (staat zo in de opslag), alleen achteraan aanvullen. */
const BOOMHUT = {
  delen: [
    { k: 'vloer', naam: 'de vloer', munten: 10, hout: 4 }, { k: 'wand', naam: 'de wanden', munten: 20, hout: 5 }, { k: 'dak', naam: 'het dak', munten: 25, hout: 4 },
    { k: 'ladder', naam: 'de touwladder', munten: 15, hout: 2 }, { k: 'vlag', naam: 'de vlag', munten: 10, hout: 1 },
  ],
  kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
  spullen: [
    { k: 'vogelhuis', naam: 'Vogelhuisje', munten: 15 }, { k: 'lantaarn', naam: 'Lantaarn', munten: 20 }, { k: 'hangmat', naam: 'Hangmat', munten: 25 },
    { k: 'band', naam: 'Bandschommel', munten: 25 }, { k: 'kijker', naam: 'Verrekijker', munten: 30 }, { k: 'gitaar', naam: 'Gitaar', munten: 30 },
  ],
  lagen: ['boom', 'band', 'hangmat', 'vogelhuis', 'vloer', 'wand', 'vlag', 'dak', 'gitaar', 'kijker', 'lantaarn', 'ladder'],
  plek: {"vloer": [12.15, 42.7, 62.5], "wand": [25.13, 28.84, 35.58], "dak": [16.0, 12.2, 53.85], "ladder": [31.57, 52.85, 15.58], "vlag": [41.09, 0.71, 10.0], "lantaarn": [19.36, 28.23, 5.96], "kijker": [60.52, 43.51, 12.5], "gitaar": [15.32, 40.44, 8.46], "hangmat": [6.35, 57.15, 24.04], "band": [73.08, 53.38, 14.42], "vogelhuis": [5.77, 80.47, 16.35], "boom": [0.96, 16.23, 98.08]}, // links, boven, breedte in procenten
};
/* De vijver: elke 5 goede antwoorden geven een schep en een worm. Volgorde van SCHAT en VISSEN nooit veranderen (staat zo in de opslag). */
const VIJVER = {
  per: 5, start: 3, vissenVanaf: 4,
  schat: [['munten', 5], ['hout', 2], ['laars'], ['energie', 3], ['steen', 2], ['munten', 3], ['steen', 2], ['dino'], ['munten', 5], ['hout', 2],
    ['energie', 3], ['fles', 10], ['munten', 8], ['hout', 2], ['energie', 3], ['steen', 2], ['munten', 5], ['hout', 2], ['beker', 15], ['munten', 10]],
  vondst: { laars: 'Een oude laars. Daar zit een gat in.', dino: 'Botten van een dinosaurus. Wat een vondst.', fles: 'Flessenpost. In de brief staat: voor de vinder 10 munten.', beker: 'Een gouden beker. Lisa geeft je er 15 munten bij.' },
  // kans = hoe vaak hij bijt, cm = kleinste en grootste
  vissen: [
    { k: 'stekel', naam: 'stekelbaars', kans: 22, cm: [4, 8], munten: 2 }, { k: 'voorn', naam: 'voorn', kans: 21, cm: [12, 30], munten: 3 },
    { k: 'baars', naam: 'baars', kans: 16, cm: [15, 40], munten: 4 }, { k: 'brasem', naam: 'brasem', kans: 13, cm: [25, 60], munten: 5 },
    { k: 'karper', naam: 'karper', kans: 10, cm: [35, 90], munten: 6 }, { k: 'paling', naam: 'paling', kans: 8, cm: [40, 90], munten: 6 },
    { k: 'snoek', naam: 'snoek', kans: 7, cm: [45, 120], munten: 8 }, { k: 'goud', naam: 'gouden vis', kans: 3, cm: [20, 50], munten: 15 },
  ],
};
/* Het schuurfeest. Volgorde van delen, spullen en gasten nooit veranderen (staat zo in de opslag), alleen achteraan aanvullen.
   Een deuntje is 16 tekens: per tik één teken = noot (0 tot 6, 0 is stil) + 7 x slagwerk (1 trom, 2 klap, 3 allebei). */
const SCHUUR = {
  delen: [{ k: 'dak', naam: 'het dak', munten: 25, steen: 6 }, { k: 'wand', naam: 'de wanden', munten: 30, steen: 6 }, { k: 'vloer', naam: 'de dansvloer', munten: 25, steen: 4 }],
  spullen: [{ k: 'slinger', naam: 'Vlaggetjes', munten: 15 }, { k: 'lampjes', naam: 'Lampjes', munten: 20 }, { k: 'disco', naam: 'Discobal', munten: 35 },
    { k: 'gitaar', naam: 'Gitaar', munten: 25 }, { k: 'piano', naam: 'Piano', munten: 30 }, { k: 'trompet', naam: 'Trompet', munten: 30 }],
  gasten: [['haan', 'de haan', 15, 2], ['schaap', 'het schaap', 38, 2], ['varken', 'het varken', 27, 19], ['kikker', 'de kikker', 62, 2], ['koe', 'de koe', 50, 19], ['kat', 'de kat', 85, 2], ['eend', 'de eend', 73, 19], ['ekster', 'Kees de ekster', 91, 24]], // naam, midden en onderkant in procenten
  perGast: 10,
  klanken: [['xylofoon', 'Xylofoon', -1], ['gitaar', 'Gitaar', 3], ['piano', 'Piano', 4], ['trompet', 'Trompet', 5]], // laatste = nummer in spullen
  noten: [523.25, 587.33, 659.25, 783.99, 880, 1046.5], notenNaam: ['do', 're', 'mi', 'sol', 'la', 'hoge do'],
  tempo: [['Rustig', .3], ['Gewoon', .23], ['Snel', .17]],
  begin: '83i3c4h2a4j4d4f0', // het liedje van Lisa
};
const MUNTWAARDE = [1, 3, 10, 30, 100];
const VAST = {
  rots:   { tik: 2, geeft: 'steen', naam: 'rots' },
  stronk: { tik: 2, geeft: 'hout', naam: 'boomstronk' },
  struik: { tik: 1, geeft: null, naam: 'braamstruik' },
};
function img(d) {
  if (!d) return '';
  if (KETENS[d.t]) return `assets/${d.t}${d.lv}.webp`;
  return `assets/${d.t}.webp`;
}
/* wat wordt dit als je er genoeg van samenvoegt? null = mooier kan niet */
function volgende(d) { const k = KETENS[d.t]; return !k ? null : d.lv < k.max ? { t: d.t, lv: d.lv + 1 } : k.boven ? { t: k.boven, lv: 1 } : null; }
function zelfde(a, b) { return a && b && a.t === b.t && (a.lv || 0) === (b.lv || 0) && KETENS[a.t]; }

/* ---------- opslag (alleen op dit apparaat) ---------- */
function zetSpeler(id) { SID = id; SPELER = SPELERS[id].naam; }
function pad() { const p = location.pathname; return p.slice(0, p.lastIndexOf('/') + 1) || '/'; }
// cookies kunnen geblokkeerd zijn (bijv. in een voorbeeldvenster); dan bewaren we in het geheugen
const GEHEUGEN = {};
function koekLees(naam) {
  if (naam in GEHEUGEN) return GEHEUGEN[naam] || null;
  try { const c = document.cookie.split('; ').find(x => x.startsWith(naam + '=')); return c ? decodeURIComponent(c.slice(naam.length + 1)) : null; } catch (e) { return null; }
}
function koekZet(naam, waarde, sessieAlleen = false) {
  GEHEUGEN[naam] = waarde;
  koekSchrijf(naam, waarde, sessieAlleen);
}
function koekSchrijf(naam, waarde, sessieAlleen = false) {
  try {
    document.cookie = `${naam}=${koekCodeer(waarde)}; ${!waarde ? 'max-age=0; ' : sessieAlleen ? '' : `max-age=${60 * 60 * 24 * 400}; `}path=${pad()}; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  } catch (e) {}
}
/* De voortgang staat op twee plekken: in localStorage (ruim) en, als reserve, in een cookie (max. 4 kB).
   Elke stand heeft een tijdstempel (ts); bij het laden wint de nieuwste. */
const KOEK_MAX = 3900;
// tekens die in een cookie gewoon mogen, blijven één teken lang; dat scheelt veel ruimte
/* Ingepakte velden voor de cookie: elk vak is één teken (volgorde van PAK_CODES nooit veranderen, alleen achteraan aanvullen) */
const PAK_TEKENS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_~!*()':@/+=[]{}";
const PAK_CODES = [...'zkmwcoaiv'].flatMap(l => [1, 2, 3, 4, 5].map(n => l + n)).concat([...'KZWHPVMT'], [...'rtb'].flatMap(l => [l, l + '.1', l + '.2', l + '.3']), [1, 2, 3, 4, 5].map(n => 'e' + n), ['E'], [1, 2, 3, 4].map(n => 'j' + n));
function pakIn(s) {
  try {
    const teken = c => { if (!c) return '.'; const i = PAK_CODES.indexOf(c); if (i < 0) throw new Error(c); return PAK_TEKENS[i]; };
    const b = s.b.split(','), [nu, goed, ...velden] = String(s.la || '0*0').split('*');
    const rijen = [b.map(teken).join(''), ...velden.map(x => { const v = new Array(b.length).fill('.'); x.split('_').filter(Boolean).forEach(c => { v[parseInt(c.slice(0, 2), 36)] = teken(c.slice(2)); }); return v.join(''); })];
    const uit = Object.assign({}, s, { b: '', la: `${nu}*${goed}`, vb: rijen.join('|') });
    const terug = pakUit(JSON.parse(JSON.stringify(uit)));
    return terug.b === s.b && terug.la === (s.la || '0*0') ? uit : s; // alleen gebruiken als het er precies zo weer uitkomt
  } catch (e) { return s; }
}
function pakUit(s) {
  if (!s.vb) return s;
  const [b, ...velden] = s.vb.split('|').map(r => [...r].map(c => (c === '.' ? '' : PAK_CODES[PAK_TEKENS.indexOf(c)] || '')));
  s.b = b.join(','); s.la = [s.la, ...velden.map(v => v.map((c, i) => c ? i.toString(36).padStart(2, '0') + c : '').filter(Boolean).join('_'))].join('*');
  delete s.vb; return s;
}
function koekCodeer(w) { return encodeURIComponent(w).replace(/%(3A|7B|7D|5B|5D|7C|40|2F|2B|3D)/g, x => decodeURIComponent(x)); }
const lsLees = naam => { try { return window.localStorage.getItem(naam); } catch (e) { return null; } };
const lsZet = (naam, w) => { try { if (w == null) window.localStorage.removeItem(naam); else window.localStorage.setItem(naam, w); return window.localStorage.getItem(naam) === w; } catch (e) { return false; } };
const koekRauw = naam => { try { const c = document.cookie.split('; ').find(x => x.startsWith(naam + '=')); return c ? decodeURIComponent(c.slice(naam.length + 1)) : null; } catch (e) { return null; } };
const leesStand = tekst => { try { const s = JSON.parse(tekst); return s && s.v === 1 ? pakUit(s) : null; } catch (e) { return null; } };
const standNaam = id => 'mistvallei_' + id;
const laatsteTs = {}; // tijdstempel van de stand die dit venster het laatst las of schreef
let bewaarFout = false;
function leesOpslag(id) { // de nieuwste geldige stand
  const naam = standNaam(id);
  let best = null;
  [lsLees(naam), koekRauw(naam), GEHEUGEN[naam]].forEach(x => { const s = x && leesStand(x); if (s && (!best || (s.ts || 0) > (best.ts || 0))) best = s; });
  return best;
}
function schrijfOpslag(id, s) {
  const naam = standNaam(id);
  s.ts = Math.max(Date.now(), (laatsteTs[id] || 0) + 1);
  const tekst = JSON.stringify(s);
  laatsteTs[id] = s.ts;
  GEHEUGEN[naam] = tekst;
  const okLs = lsZet(naam, tekst);
  let klein = tekst;
  if (koekCodeer(klein).length + naam.length > KOEK_MAX) klein = JSON.stringify(pakIn(s)); // eerst inpakken, daarbij gaat niets verloren
  if (koekCodeer(klein).length + naam.length > KOEK_MAX) klein = JSON.stringify(Object.assign(JSON.parse(klein), { gr: undefined })); // de pijltjes kunnen als eerste weg uit de reserve
  if (koekCodeer(klein).length + naam.length > KOEK_MAX) klein = JSON.stringify(Object.assign(JSON.parse(klein), { kb: null, lm: undefined, dg: String(s.dg || '').split('.').slice(-15).join('.') }));
  // past het nog niet, dan gaat de herhaallijst uit de reserve (de gewone opslag houdt alles)
  if (koekCodeer(klein).length + naam.length > KOEK_MAX) klein = JSON.stringify(Object.assign(JSON.parse(klein), { hw: '' }));
  let okKoek = false;
  if (koekCodeer(klein).length + naam.length <= KOEK_MAX) { koekSchrijf(naam, klein); okKoek = koekRauw(naam) === klein; }
  bewaarFout = !okLs && !(okKoek && klein === tekst);
  const m = document.getElementById('bewaar-fout'); if (m) m.hidden = !bewaarFout;
}
function wisOpslag(id) {
  const naam = standNaam(id);
  maakKopie(id, 'voor het wissen');
  delete GEHEUGEN[naam]; delete laatsteTs[id];
  lsZet(naam, null); koekSchrijf(naam, '');
}
/* reservekopieën: elke speeldag één, plus één vóór elke ingreep in het ouderscherm */
const kopieNaam = id => 'mistvallei_kopie_' + id;
function leesKopieen(id) { try { const l = JSON.parse(lsLees(kopieNaam(id)) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
function maakKopie(id, waarom = '') {
  const s = leesOpslag(id); if (!s || s.nieuw) return;
  const l = leesKopieen(id);
  if (!waarom && l.some(k => !k.w && k.d === dagNr())) return;
  l.push({ d: dagNr(), t: Date.now(), w: waarom, s });
  const dag = l.filter(k => !k.w).slice(-5), extra = l.filter(k => k.w).slice(-4);
  lsZet(kopieNaam(id), JSON.stringify([...dag, ...extra].sort((a, b) => a.t - b.t)));
}
function laad() { const s = leesOpslag(SID); laatsteTs[SID] = s ? s.ts || 0 : 0; return s; }
/* ---------- toestand ---------- */
const st = {
  energie: 6, munten: 0, hout: 0, steen: 0,
  orders: [], groei: 0, groeiTotaal: 0, ordersKlaar: 0,
  tafels: { niv: 0, hist: [], hulp: {}, fouten: {}, reeks: 0 },
  raceRecord: 0, introGezien: false, trRecord: 0, lm: { 1: [], 2: [], 3: [] },
  lh: { ruim: false, voorlees: false, flits: false }, boek: '', mvNr: 1, dg: {}, show: [], tl: [], nw: {}, hw: [], hk: 0, hks: 0,
  ond: {}, klussen: null, vrij: false, velden: [new Array(N).fill(null)], misten: [new Array(N).fill(false)], land: 0, landGoed: 0,
  geb: [{ heel: 0, p: -1, v: 0 }, { heel: 0, p: -1, v: 0 }], // p = product in de maak, v = goede antwoorden waarbij het klaar is
  bh: { n: 0, dak: 0, vlag: 0, heb: 0, aan: 0, beurt: 0, dag: 0 }, // boomhut: n = gebouwde delen, dak/vlag = kleur, heb/aan = spullen (bits), beurt = gratis bouwbeurten, dag = laatst verdiend
  sf: { n: 0, heb: 0, basis: 0, klank: 0, tempo: 1, nr: 0, lied: [] }, // schuurfeest: n = delen klaar, basis = goede antwoorden bij de opening
  gr: {}, // groei per onderdeel: de laatste 20 antwoorden, elk als één teken (niveau en goed of fout)
  af: { uit: false, h: '' }, // afwisselen: de laatste rondes, één letter per ronde
  sp: MV_TOCHT.nieuwSp(), // het spoor in de mist
  rv: { b: '', vis: [], g: 0, keer: 0, dag: 0, k: 0, z: 0 }, // de rivier: b = per plek hoe goed hij die kent, vis = [aantal, grootste cm], g = goede antwoorden, z = vangsten sinds de laatste reuzenvis
  kr: { v: 0, w: '', d: 0, n: 0 }, // de gouden kar: v = goede antwoorden waarbij hij komt, w = wat hij wil (letters), d = dag, n = aantal ruilen
  dp: MV_DORP.lees(''), // het dorp: b = goede antwoorden bij de vorige bouwstap, d = laatste bouwdag, h = per huis de stappen en kleuren
  gi: { dag: 0, keer: 0, s: [], m: 0, b: 0, g: 0, gd: 0 }, // gitaarhoek: laatste dag, aantal keer geoefend, sterren per les
  vj: { basis: null, extra: 0, dag: 0, mask: 0, worp: 0, vis: [] }, // vijver: basis = goede antwoorden bij het begin, extra = dagbeurten, mask = gegraven stukken, worp = gebruikte wormen, vis = [aantal, grootste cm]
};
const REKEN = Object.assign({}, window.MV_REKEN || {}, window.MV_TAAL || {});
const TAAL_KEYS = Object.keys(window.MV_TAAL || {});
const REKEN_KEYS = Object.keys(REKEN);
const PLEKKEN = [
  { k: 'tafels', naam: 'Het kippenhok', img: 'kippenhok', kort: 'Tafels en delen', klus: 'Eierbestelling' },
  ...REKEN_KEYS.map(k => ({ k, naam: REKEN[k].naam, img: REKEN[k].img, kort: REKEN[k].uitlegKort, klus: REKEN[k].klus })),
];
const PLEK = Object.fromEntries(PLEKKEN.map(p => [p.k, p]));
function nieuwOnd() { return { niv: 0, hist: [], hulp: {}, fouten: {}, reeks: 0, start: 0, laatst: 0, goed: 0, tot: 0 }; }
REKEN_KEYS.forEach(k => { st.ond[k] = nieuwOnd(); });
const ST_LEEG = JSON.stringify(st);
function resetSt() { const l = JSON.parse(ST_LEEG); Object.keys(st).forEach(k => { st[k] = l[k]; }); }
// st.veld en st.mist zijn altijd het stuk land waar je nu bent
Object.defineProperty(st, 'veld', { get: () => st.velden[st.land], set: v => { st.velden[st.land] = v; } });
Object.defineProperty(st, 'mist', { get: () => st.misten[st.land], set: v => { st.misten[st.land] = v; } });
const goedTotaal = () => [st.tafels, ...Object.values(st.ond)].reduce((a, o) => a + (o.goed || 0), 0) + (st.gi.g || 0) + (st.sp.g || 0) + (st.rv.g || 0); // gitaar, speurtochten en de rivier tellen mee
function ondState(k) { return k === 'tafels' ? st.tafels : st.ond[k]; }
const vandaag = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const dagNr = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 864e5);

/* compacte codering voor het veld */
function codeer(d) {
  if (!d) return '';
  const map = { ...LETTER, rots: 'r', stronk: 't', struik: 'b', zaadzak: 'Z', kist: 'K', wortelzak: 'W', hooibaal: 'H', pittenpot: 'P', voerbak: 'V', maismand: 'M', voerton: 'T', appelkrat: 'E' };
  return map[d.t] + (d.lv || '') + (d.tik ? '.' + d.tik : '');
}
function decodeer(c) {
  if (!c) return null;
  const map = { z: 'zaad', k: 'kip', m: 'munt', j: 'juweel', w: 'wortel', c: 'koe', r: 'rots', t: 'stronk', b: 'struik', Z: 'zaadzak', K: 'kist', W: 'wortelzak', H: 'hooibaal', o: 'zon', a: 'schaap', P: 'pittenpot', V: 'voerbak', i: 'mais', v: 'varken', M: 'maismand', T: 'voerton', e: 'appel', E: 'appelkrat' };
  const [kop, tik] = c.split('.');
  const t = map[kop[0]]; if (!t) return null;
  const d = { t };
  if (kop.length > 1) d.lv = +kop.slice(1);
  if (tik) d.tik = +tik;
  return d;
}
/* gekocht land, zuinig opgeslagen: huidig land * teller * veld * veld ... (alleen de gevulde vakken) */
function landTekst() {
  return [st.land, st.landGoed, ...st.velden.slice(1).map(v => v.map((d, i) => d ? i.toString(36).padStart(2, '0') + codeer(d) : '').filter(Boolean).join('_'))].join('*');
}
function leesLand(t) {
  const [nu, goed, ...velden] = String(t || '').split('*');
  velden.slice(0, LANDEN.length - 1).forEach((x, j) => {
    const v = new Array(N).fill(null);
    x.split('_').forEach(c => { const i = parseInt(c.slice(0, 2), 36); if (i >= 0 && i < N) v[i] = decodeer(c.slice(2)); });
    st.velden[j + 1] = v; st.misten[j + 1] = new Array(N).fill(false);
  });
  st.landGoed = +goed || 0; st.land = st.velden[+nu] ? +nu : 0;
}
/* Velden die deze versie niet kent (gemaakt door een nieuwere versie) blijven bewaard en gaan bij het opslaan gewoon weer mee. */
const BEKEND = 'dp nw kr rv gr v e m h s af gb bh vj sf gi sp la b mi o g gt n rr i k od kb vrij tr lm lh bk tl hw hk hks mv dg sh ts vb nieuw'.split(' ');
let vreemd = {};
const LIED_LEEG = '0'.repeat(16);
function sfTekst(f) { return f.n ? [f.n, f.heb, f.basis, f.klank, f.tempo, f.nr, ...f.lied.map(l => (l === LIED_LEEG ? '' : l))].join('.') : ''; }
function leesSf(tekst) {
  if (!tekst) return { n: 0, heb: 0, basis: 0, klank: 0, tempo: 1, nr: 0, lied: [SCHUUR.begin, LIED_LEEG, LIED_LEEG] };
  const x = String(tekst).split('.'), g = i => +x[i] || 0;
  return { n: Math.min(SCHUUR.delen.length, g(0)), heb: g(1), basis: g(2), klank: SCHUUR.klanken[g(3)] ? g(3) : 0, tempo: SCHUUR.tempo[g(4)] ? g(4) : 1, nr: g(5) % 3, lied: [6, 7, 8].map(i => (/^[0-9a-r]{16}$/.test(x[i] || '') ? x[i] : LIED_LEEG)) };
}
function leesVj(tekst) {
  const x = String(tekst || '').split('.'), vis = String(x[5] || '').split('_').map(v => v.split('-').map(n => +n || 0));
  return { basis: tekst && x[0] !== '' && isFinite(+x[0]) ? +x[0] : null, extra: +x[1] || 0, dag: +x[2] || 0, mask: (parseInt(x[3] || '0', 36) || 0) & 0xFFFFF, worp: +x[4] || 0, vis: VIJVER.vissen.map((_, i) => [(vis[i] || [])[0] || 0, (vis[i] || [])[1] || 0]) };
}
function leesBh(tekst) {
  const [n, dak, vlag, heb, aan, beurt, dag] = String(tekst || '').split('.').map(x => +x || 0);
  return { n: Math.min(BOOMHUT.delen.length, n || 0), dak: BOOMHUT.kleuren[dak] ? dak : 0, vlag: BOOMHUT.kleuren[vlag] ? vlag : 0, heb: heb || 0, aan: aan || 0, beurt: beurt || 0, dag: dag || 0 };
}
MV_NIEUW.bron = () => st.nw;
function bewaarNu() {
  if (!geladen) return; // nooit een half geladen of net geleegde boerderij bewaren
  try {
    // heeft een ander tabblad intussen verder gespeeld? Bewaar die stand dan eerst als kopie.
    const op = leesStand(lsLees(standNaam(SID)) || ''); if (op && (op.ts || 0) > (laatsteTs[SID] || 0)) maakKopie(SID, 'uit een ander tabblad');
    const s = {
      ...vreemd, gr: grTekst(st.gr), af: (st.af.uit ? '-' : '') + st.af.h, v: 1, e: st.energie, m: st.munten, h: st.hout, s: st.steen,
      gb: st.geb.map(g => [g.heel, g.p < 0 ? 'x' : g.p, g.v].join('.')).join('_'), bh: [st.bh.n, st.bh.dak, st.bh.vlag, st.bh.heb, st.bh.aan, st.bh.beurt, st.bh.dag].join('.'), vj: [st.vj.basis, st.vj.extra, st.vj.dag, st.vj.mask.toString(36), st.vj.worp, st.vj.vis.map(v => v[0] ? v.join('-') : '').join('_')].join('.'), sf: sfTekst(st.sf), gi: MV_GITAAR.giTekst(st.gi), sp: MV_TOCHT.spTekst(st.sp), rv: MV_RIVIER.tekst(st.rv), dp: MV_DORP.tekst(st.dp), kr: st.kr.n || st.kr.w ? [st.kr.v, st.kr.w, st.kr.d, st.kr.n].join('.') : '', la: landTekst(), b: st.velden[0].map(codeer).join(','), mi: st.misten[0].map(x => x ? 1 : 0).join(''),
      o: st.orders, g: st.groei, gt: st.groeiTotaal, n: st.tafels, rr: st.raceRecord, i: st.introGezien ? 1 : 0, k: st.ordersKlaar,
      od: Object.fromEntries(Object.entries(st.ond).map(([k, o]) => [k, [o.niv, (o.hist || []).join(''), o.reeks || 0, o.start || 0, o.laatst || 0, o.goed || 0, o.tot || 0, o.flitsMs || 0, Object.entries(o.fouten || {}).filter(x => x[1]).map(x => x[0] + ':' + x[1]).join('|')]])), kb: st.klussen, vrij: st.vrij ? 1 : 0, tr: st.trRecord, lm: st.lm, lh: ['ruim', 'voorlees', 'flits'].map(x => st.lh[x] ? 1 : 0).join(''), bk: st.boek, tl: st.tl.join('.'), nw: MV_NIEUW.tekst(st.nw), hw: hwTekst(st.hw), hk: st.hk, hks: st.hks, mv: st.mvNr, dg: Object.entries(st.dg).sort((a, b) => a[0] - b[0]).slice(-45).map(x => x[0] + '-' + x[1]).join('.'), sh: st.show.slice(-10).map(x => x.join('-')).join('.'),
    };
    schrijfOpslag(SID, s);
  } catch (e) {}
}

function beginVeld() {
  const v = new Array(N).fill(null);
  const zet = (r, k, d) => { v[r * KOL + k] = d; };
  zet(3, 3, { t: 'zaadzak' });
  zet(2, 2, { t: 'zaad', lv: 1 }); zet(2, 4, { t: 'zaad', lv: 1 });
  zet(4, 2, { t: 'kip', lv: 1 }); zet(4, 4, { t: 'kip', lv: 1 });
  zet(1, 3, { t: 'munt', lv: 1 });
  zet(0, 0, { t: 'rots' }); zet(0, 6, { t: 'stronk' }); zet(1, 6, { t: 'struik' });
  zet(4, 0, { t: 'struik' }); zet(3, 6, { t: 'rots' });
  // onder de mist (rij 5-7)
  zet(5, 1, { t: 'stronk' }); zet(5, 5, { t: 'rots' }); zet(6, 3, { t: 'kist' });
  zet(6, 0, { t: 'struik' }); zet(7, 2, { t: 'rots' }); zet(7, 6, { t: 'stronk' }); zet(6, 6, { t: 'kip', lv: 2 });
  st.veld = v;
  st.mist = v.map((_, i) => Math.floor(i / KOL) >= 5);
}

const MIST_VLAKKEN = [ // volgorde waarin de mist optrekt
  [35, 36, 37, 38], [39, 40, 41, 42, 43], [44, 45, 46, 47], [48, 49, 50, 51, 52], [53, 54, 55],
];
const GROEI_PER_VLAK = 15;

/* ---------- geluid (in de browser gemaakt) ---------- */
let ac = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
function toon(f, dur = .12, type = 'sine', vol = .18, glij = 0, wacht = 0) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + wacht;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (glij) o.frequency.exponentialRampToValueAtTime(f * glij, t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .02);
}
const geluid = {
  plop: () => toon(420, .12, 'sine', .2, 1.8),
  samen: () => { toon(523, .12, 'triangle', .2); toon(659, .12, 'triangle', .2, 1, .08); toon(784, .2, 'triangle', .2, 1, .16); },
  tik: () => toon(180, .08, 'square', .08, .7),
  goed: () => { toon(660, .1, 'triangle', .2); toon(990, .18, 'triangle', .2, 1, .09); },
  bijna: () => toon(300, .2, 'sine', .14, .85),
  munt: () => { toon(1200, .07, 'square', .07); toon(1600, .12, 'square', .07, 1, .06); },
  kist: () => { toon(330, .1, 'sawtooth', .08, 1.5); toon(660, .25, 'triangle', .18, 1, .1); },
};

/* ---------- DOM ---------- */
const $ = s => document.querySelector(s);
const veldEl = $('#veld');
const vakken = [];
function bouwVeld() {
  veldEl.innerHTML = ''; vakken.length = 0;
  for (let i = 0; i < N; i++) {
    const v = document.createElement('div');
    v.className = 'vak'; v.dataset.i = i;
    veldEl.appendChild(v); vakken.push(v);
  }
}
function tekenVak(i, nieuw = false) {
  const v = vakken[i], d = st.veld[i];
  v.classList.toggle('mist', st.mist[i]);
  let html = '';
  if (d) {
    html = `<img class="ding${nieuw ? ' nieuw' : ''}" src="${img(d)}" alt="${naamVan(d)}" draggable="false">`;
    if (KETENS[d.t]) { html += `<span class="niveau-stip">${d.lv}</span>`; if (!st.mist[i]) ontdek(d); }
    if (VAST[d.t] && VAST[d.t].tik > 1 && d.tik) html += `<span class="tik-balk"><i style="width:${(d.tik / VAST[d.t].tik) * 100}%"></i></span>`;
  }
  v.innerHTML = html;
  v.setAttribute('aria-label', st.mist[i] ? 'mist' : d ? naamVan(d) : 'leeg vak');
}
function naamVan(d) {
  if (KETENS[d.t]) return KETENS[d.t].namen[d.lv - 1];
  if (VAST[d.t]) return VAST[d.t].naam;
  return { zaadzak: 'zaadzak', kist: 'voorraadkist', wortelzak: 'zak met wortelzaadjes', hooibaal: 'hooibaal', pittenpot: 'pot met zonnepitten', voerbak: 'voerbak', maismand: 'mand met maiskorrels', voerton: 'ton met varkensvoer', appelkrat: 'krat met appels' }[d.t] || d.t;
}
function tekenAlles() { for (let i = 0; i < N; i++) tekenVak(i); tekenVoorraad(); tekenOrders(); tekenMist(); tekenKlussen(); tekenLanden(); }
function tekenVoorraad() {
  $('#v-energie').textContent = st.energie; $('#v-munten').textContent = st.munten;
  $('#v-hout').textContent = st.hout; $('#v-steen').textContent = st.steen;
  $('#pil-munten').classList.toggle('kan-kopen', kanKopen()); tekenGebouwen(); tekenKar(); tekenBoomhut(); tekenVijver(); tekenRivier(); tekenDorp(); tekenSchuur(); tekenTocht();
}
function bonk(id) { const el = $(id); el.classList.remove('bonk'); void el.offsetWidth; el.classList.add('bonk'); }
function tekenRecord() {}

/* ---------- Lisa ---------- */
function lisa(tekst, knoppen = []) {
  $('#lisa-tekst').textContent = tekst;
  const k = $('#lisa-knoppen'); k.innerHTML = '';
  knoppen.forEach(([label, fn, cls]) => {
    const b = document.createElement('button'); b.className = 'knop knop-klein ' + (cls || 'knop-licht'); b.textContent = label;
    b.addEventListener('click', fn); k.appendChild(b);
  });
}
const INTRO = () => [
  `Hoi ${SPELER}! Ik ben boerin Lisa, en dit is Kees, mijn ekster. Welkom in de Mistvallei.`,
  'Vroeger was de vallei groot. Toen kwam de mist en verdween bijna alles. Maar als we slim werken, trekt de mist weer op.',
  'Sleep drie dezelfde dingen bij elkaar, dan worden ze samen iets beters. Drie zaadjes worden een spruitje. Met vijf krijg je er zelfs twee.',
  'Tik op de zaadzak voor nieuwe zaadjes. Dat kost energie. Energie verdien je met de klussen van vandaag, of op een plek op de boerderij. Laten we beginnen!',
];
function speelIntro(n = 0) {
  const I = INTRO();
  if (n >= I.length) { st.introGezien = true; bewaarNu(); lisa(standaardTip()); return; }
  lisa(I[n], [[n < I.length - 1 ? 'Verder' : 'Aan de slag', () => speelIntro(n + 1), 'knop-groen']]);
}
function standaardTip() {
  const af = st.geb.findIndex(gebKlaar); if (af >= 0) return `${eersteHoofd(GEBOUWEN[af].recepten[st.geb[af].p].naam)} klaar! Tik op ${lidwoord(GEBOUWEN[af].naam)} om te verkopen.`;
  const maak = st.geb.findIndex((g, i) => kanRepareren(i)); if (maak >= 0) return `Je hebt genoeg hout en steen voor ${lidwoord(GEBOUWEN[maak].naam)}. Tik op het kapotte gebouw.`;
  if (karHier() && karWensen().some(heeftGoud) && Math.random() < .6) return 'De gouden kar is er, en jij hebt iets van goud. Kijk eens bij de bestellingen.';
  if (st.bh.beurt) return 'Je hebt een bouwbeurt voor de boomhut. Tik op de boomhut en bouw verder.';
  if (Math.random() < .35) { if (!vjVol() && scheppen() > 0) return 'Je hebt een schep voor de vijver. Wat zou er onder het zand liggen?'; if (kanVissen()) return 'Je hebt een worm. Ga je vissen in de vijver?'; }
  if (kanSchuur() && Math.random() < .6) return `Je hebt genoeg munten en steen voor ${SCHUUR.delen[st.sf.n].naam} van de oude schuur.`;
  if (MV_DORP.kan(st.dp) && Math.random() < .7) return `Je hebt alles voor ${MV_DORP.stapNaam(st.dp)}. Ga maar naar het dorp.`;
  if (kanBouwen() && Math.random() < .5) return `Je kunt verder bouwen aan je boomhut. Je hebt genoeg voor ${BOOMHUT.delen[st.bh.n].naam}.`;
  if (kanKopen()) return `Je hebt genoeg gespaard voor ${lidwoord(LANDEN[st.velden.length].naam)}. Tik bovenaan op je munten.`;
  if (st.energie <= 0) return 'Je energie is op. Doe een klus of kies een plek op de boerderij om nieuwe energie te verdienen.';
  if (st.klussen && st.klussen.dag === vandaag() && st.klussen.klaar.length < st.klussen.lijst.length && Math.random() < .5) return 'Op het klussenbord staan de klussen van vandaag. Tik op Begin of Verder.';
  const tips = [
    'Tik op een rots of boomstronk om hem op te ruimen. Dat levert steen of hout op.',
    'Kijk bij de bestellingen wat de buren willen hebben.',
    'Tik op een munt om hem in je beurs te doen. Of voeg eerst drie munten samen, dan zijn ze meer waard.',
    'Hoe meer sommen je goed hebt, hoe meer de mist optrekt.',
    'Een kip of haan kan ook eieren leggen. Tik er maar eens op.',
  ];
  return tips[Math.floor(Math.random() * tips.length)];
}

/* ---------- veld-logica ---------- */
function buren(i) {
  const r = Math.floor(i / KOL), k = i % KOL, out = [];
  if (r > 0) out.push(i - KOL); if (r < RIJ - 1) out.push(i + KOL);
  if (k > 0) out.push(i - 1); if (k < KOL - 1) out.push(i + 1);
  return out;
}
function vrijVakBij(i) {
  // dichtstbijzijnde lege, niet-mistige plek (breedte-eerst)
  const gezien = new Set([i]), rij = [i];
  while (rij.length) {
    const x = rij.shift();
    if (!st.veld[x] && !st.mist[x] && x !== i) return x;
    for (const b of buren(x)) if (!gezien.has(b)) { gezien.add(b); rij.push(b); }
  }
  return -1;
}
function groep(start, soort) {
  const uit = [], gezien = new Set([start]), rij = [start];
  while (rij.length) {
    const x = rij.shift();
    if (!st.mist[x] && zelfde(st.veld[x], soort)) {
      uit.push(x);
      for (const b of buren(x)) if (!gezien.has(b)) { gezien.add(b); rij.push(b); }
    }
  }
  return uit;
}
function plaats(i, d) { st.veld[i] = d; tekenVak(i, true); }

function probeerSamen(doel, extra = 0, soortExtra = null) {
  const d = st.veld[doel] || soortExtra;
  const nieuwSoort = d && volgende(d); if (!nieuwSoort) return false;
  const g = st.veld[doel] ? groep(doel, d) : [];
  const n = g.length + extra;
  const per = KETENS[d.t].samen || 3; if (n < per) return false;
  const vijftallen = per === 3 ? Math.floor(n / 5) : 0, rest = Math.floor((n - vijftallen * 5) / per);
  const verbruik = vijftallen * 5 + rest * per;
  const nieuw = vijftallen * 2 + rest;
  const gesorteerd = g.slice().sort((a, b) => afstand(a, doel) - afstand(b, doel));
  const weg = gesorteerd.slice(0, verbruik - extra);
  weg.forEach(x => { st.veld[x] = null; tekenVak(x); });
  const plekken = [doel, ...weg.filter(x => x !== doel)];
  for (let j = 0; j < nieuw; j++) plaats(plekken[j], { ...nieuwSoort });
  geluid.samen();
  const naamN = KETENS[nieuwSoort.t].namen[nieuwSoort.lv - 1];
  if (nieuwSoort.t === 'juweel') lisa(volgende(nieuwSoort) ? `Wauw, een ${naamN}! Twee dezelfde edelstenen worden samen een nog mooiere.` : 'Wauw, een diamant! Dit is het allermooiste van de hele vallei.');
  else if (nieuwSoort.t === 'munt' && nieuwSoort.lv === KETENS.munt.max) lisa('Een schatkist! Bewaar hem maar. Drie schatkisten worden samen een robijn.');
  else if (!volgende(nieuwSoort)) lisa(`Wauw, een ${naamN}! Hier wil koopman Barend van de gouden kar vast iets moois voor geven.`);
  const hier = st.land, wie = SID;
  setTimeout(() => { if (st.land === hier && SID === wie && probeerSamen(doel)) { tekenOrders(); bewaarNu(); } }, 300);
  tekenOrders(); bewaarNu();
  return true;
}
function afstand(a, b) { return Math.abs(Math.floor(a / KOL) - Math.floor(b / KOL)) + Math.abs(a % KOL - b % KOL); }

function geenEnergie() {
  bonk('#pil-energie'); geluid.bijna();
  energieTip('Je energie is op.');
}

function tik(i, zeker = false) {
  if (st.mist[i]) { lisa('Daar ligt nog mist. Hoe meer sommen je goed maakt, hoe meer de mist optrekt.'); return; }
  const d = st.veld[i]; if (!d) return;
  const geeftNieuw = ZAK[d.t] || (['kip', 'koe', 'schaap', 'varken'].includes(d.t) && d.lv >= 3 ? d.t : null);
  if (geeftNieuw) {
    if (st.energie <= 0) return geenEnergie();
    const plek = vrijVakBij(i);
    if (plek < 0) { lisa('Het veld is vol. Voeg eerst dingen samen of lever een bestelling.'); return; }
    st.energie--; tekenVoorraad();
    const kans = d.lv ? (d.lv >= 5 ? 2 : 1) : (Math.random() < .15 ? 2 : 1);
    plaats(plek, { t: geeftNieuw, lv: kans });
    geluid.plop(); wiebel(i); bewaarNu(); tekenOrders();
    if (st.energie === 0) setTimeout(() => energieTip('Dat was je laatste energie.'), 400);
    return;
  }
  if (VAST[d.t]) {
    if (st.energie <= 0) return geenEnergie();
    st.energie--; d.tik = (d.tik || 0) + 1; geluid.tik(); wiebel(i);
    if (d.tik >= VAST[d.t].tik) {
      const geeft = VAST[d.t].geeft;
      st.veld[i] = null;
      if (geeft) { st[geeft] += 2; bonk('#v-' + geeft); vlieg(vakken[i], `assets/${geeft}.webp`, '#v-' + geeft); }
      else if (Math.random() < .6) { st.veld[i] = { t: LANDEN[st.land].soort || 'zaad', lv: 1 }; }
      tekenVak(i, true);
    } else tekenVak(i);
    tekenVoorraad(); bewaarNu();
    return;
  }
  if (d.t === 'kist') {
    st.veld[i] = null; tekenVak(i);
    const inhoud = kistInhoud();
    let plek = i;
    inhoud.forEach((x, n) => {
      const p = n === 0 ? i : vrijVakBij(plek);
      if (p >= 0) { plaats(p, x); plek = p; }
    });
    geluid.kist(); tekenOrders(); bewaarNu();
    return;
  }
  if (d.t === 'juweel') { wiebel(i); lisa(volgende(d) ? `Dit is een ${naamVan(d)}. Sleep er nog zo een bij, dan wordt het een ${naamVan(volgende(d))}.` : 'Dit is een diamant. Mooier wordt het niet.'); return; }
  if (d.t === 'munt' && d.lv === KETENS.munt.max && !zeker) { // een schatkist gaat niet per ongeluk open
    const l = st.land, wie = SID; wiebel(i);
    lisa(`Drie schatkisten worden samen een robijn. Of wil je deze openmaken voor ${MUNTWAARDE[d.lv - 1]} munten?`, [['Maak open', () => { if (SID === wie && st.land === l && st.veld[i] === d) tik(i, true); }, 'knop-oranje'], ['Bewaar hem', () => lisa(standaardTip())]]);
    return;
  }
  if (d.t === 'munt') {
    const w = MUNTWAARDE[d.lv - 1];
    st.veld[i] = null; tekenVak(i); st.munten += w;
    vlieg(vakken[i], img(d), '#v-munten'); geluid.munt(); bonk('#v-munten'); tekenVoorraad(); bewaarNu();
    if (kanKopen()) lisa(standaardTip(), [['Bekijk de vallei', openKaart, 'knop-oranje']]);
    else if (st.munten >= 10 && !muntTip && st.velden.length < LANDEN.length) { muntTip = true; lisa('Met munten koop je nieuw land. Tik bovenaan op je munten om de vallei te bekijken.', [['Bekijk de vallei', openKaart, 'knop-oranje']]); }
    return;
  }
  wiebel(i);
}
function kistInhoud() {
  const opties = [{ t: 'zaad', lv: 1 }, { t: 'zaad', lv: 1 }, { t: 'kip', lv: 1 }, { t: 'kip', lv: 1 }, { t: 'munt', lv: 1 }, { t: 'zaad', lv: 2 }];
  const eigen = LANDEN[st.land].soort; // op gekocht land zit er vooral iets van dat land in
  if (eigen) opties.splice(0, 5, { t: eigen, lv: 1 }, { t: eigen, lv: 1 }, { t: eigen, lv: 1 }, { t: eigen, lv: 2 }, { t: 'munt', lv: 1 });
  const uit = [];
  for (let n = 0; n < 3; n++) uit.push({ ...opties[Math.floor(Math.random() * opties.length)] });
  return uit;
}
function wiebel(i) { const el = vakken[i].querySelector('.ding'); if (el) { el.classList.remove('wiebel', 'nieuw'); void el.offsetWidth; el.classList.add('wiebel'); } }
function vlieg(vanEl, src, naarSel) {
  const a = vanEl.getBoundingClientRect(), b = document.querySelector(naarSel).getBoundingClientRect();
  const v = document.createElement('img'); v.src = src; v.className = 'vlieger';
  v.style.left = (a.left + a.width / 2 - 17) + 'px'; v.style.top = (a.top + a.height / 2 - 17) + 'px';
  $('#vliegers').appendChild(v);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    v.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top + b.height / 2 - (a.top + a.height / 2)}px) scale(.6)`;
    v.style.opacity = '.4';
  }));
  setTimeout(() => v.remove(), 800);
}
function zetOpVeld(d, voorkeur) {
  const start = voorkeur != null ? voorkeur : 24;
  const p = (!st.veld[start] && !st.mist[start]) ? start : vrijVakBij(start);
  if (p >= 0) { plaats(p, d); return p; }
  // hier is het vol: kijk op je andere land
  for (let l = 0; l < st.velden.length; l++) { const q = st.velden[l].findIndex((x, i) => !x && !st.misten[l][i]); if (q >= 0) { st.velden[l][q] = d; return q; } }
  return -1;
}

/* ---------- slepen ---------- */
let sleep = null;
const kloon = $('#sleep-kloon');
veldEl.addEventListener('pointerdown', e => {
  const v = e.target.closest('.vak'); if (!v) return;
  audio();
  const i = +v.dataset.i;
  sleep = { i, x: e.clientX, y: e.clientY, bezig: false, id: e.pointerId };
  v.classList.add('actief');
});
window.addEventListener('pointermove', e => {
  if (!sleep || e.pointerId !== sleep.id) return;
  const d = st.veld[sleep.i];
  if (!sleep.bezig) {
    if (Math.hypot(e.clientX - sleep.x, e.clientY - sleep.y) < 8) return;
    if (!d || st.mist[sleep.i] || VAST[d.t]) return; // vaste dingen kun je niet slepen
    sleep.bezig = true;
    const r = vakken[sleep.i].getBoundingClientRect();
    kloon.style.width = r.width + 'px'; kloon.style.height = r.height + 'px';
    kloon.innerHTML = `<img src="${img(d)}" alt="">`; kloon.style.display = 'block';
    vakken[sleep.i].classList.add('verberg');
    if (KETENS[d.t]) for (let j = 0; j < N; j++) if (j !== sleep.i && !st.mist[j] && zelfde(st.veld[j], d)) vakken[j].classList.add('match');
  }
  kloon.style.left = e.clientX + 'px'; kloon.style.top = e.clientY + 'px';
  vakken.forEach(v => v.classList.remove('doel'));
  const onder = vakOnder(e.clientX, e.clientY);
  if (onder >= 0 && onder !== sleep.i) vakken[onder].classList.add('doel');
});
function vakOnder(x, y) {
  const el = document.elementFromPoint(x, y); const v = el && el.closest && el.closest('.vak');
  return v ? +v.dataset.i : -1;
}
function eindSleep(e) {
  if (!sleep || (e && e.pointerId !== sleep.id)) return;
  const s = sleep; sleep = null;
  vakken.forEach(v => v.classList.remove('doel', 'match', 'verberg', 'actief'));
  kloon.style.display = 'none';
  if (!s.bezig) { if (e && e.type === 'pointerup') tik(s.i); return; }
  const naar = e ? vakOnder(e.clientX, e.clientY) : -1;
  if (naar < 0 || naar === s.i) return;
  verplaats(s.i, naar);
}
window.addEventListener('pointerup', eindSleep);
window.addEventListener('pointercancel', eindSleep);

function verplaats(van, naar) {
  if (st.mist[naar]) { lisa('Daar ligt nog mist. Daar kun je nog niets neerzetten.'); return; }
  const a = st.veld[van], b = st.veld[naar];
  if (b && VAST[b.t]) { lisa(`Er staat een ${VAST[b.t].naam} in de weg. Tik erop om hem op te ruimen.`); return; }
  if (b && zelfde(a, b)) {
    if (!volgende(b)) { lisa('Dit is al het allermooiste. Verder kan het niet.'); return; }
    st.veld[van] = null; tekenVak(van);
    if (probeerSamen(naar, 1)) return;
    st.veld[van] = a; tekenVak(van);
    lisa(a.t === 'munt' && a.lv === KETENS.munt.max ? 'Je hebt drie schatkisten nodig voor een robijn. Zoek er nog eentje bij.' : 'Je hebt er drie nodig om samen te voegen. Zoek er nog eentje bij.');
    wiebel(naar); return;
  }
  st.veld[naar] = a; st.veld[van] = b || null;
  tekenVak(van); tekenVak(naar);
  geluid.plop();
  const samen = probeerSamen(naar);
  if (b && st.veld[van]) probeerSamen(van);
  if (!samen) { tekenOrders(); bewaarNu(); }
}

/* ---------- bestellingen van de buren ---------- */
const BUREN = [
  { naam: 'Buurvrouw Fatma', kleur: '#d1653f' }, { naam: 'Bakker Mees', kleur: '#b8860b' },
  { naam: 'Opa Sjors', kleur: '#5b7fb5' }, { naam: 'Juf Noor', kleur: '#8a5bb5' }, { naam: 'Molenaar Jip', kleur: '#3f9a7a' },
];
const gewildeSoorten = () => ['zaad', 'kip', ...LANDEN.slice(1, st.velden.length).map(l => l.soort)];
/* De buren groeien mee: hoe nieuwer het land, hoe vaker ze erom vragen. Waar een andere buur al om vraagt, slaan ze liefst over. */
function kiesBuurWaar(items) {
  const al = [...st.orders.flatMap(o => o.items), ...items].map(x => x.t), alles = gewildeSoorten().map((t, i) => [t, i < 2 ? 1 : i]), vrij = alles.filter(([t]) => !al.includes(t)), l = vrij.length ? vrij : alles;
  let s = Math.random() * l.reduce((a, [, w]) => a + w, 0); for (const [t, w] of l) if ((s -= w) < 0) return t;
  return l[l.length - 1][0];
}
function nieuweOrder(eerst = null) {
  const bezet = st.orders.map(o => o.b);
  const vrij = BUREN.map((_, k) => k).filter(k => !bezet.includes(k));
  const buur = kies(vrij.length ? vrij : BUREN.map((_, k) => k));
  const stap = Math.min(st.ordersKlaar, 12);
  const maxLv = stap < 3 ? 2 : stap < 7 ? 3 : 4;
  const items = [];
  const aantal = Math.random() < .5 ? 1 : 2;
  for (let n = 0; n < aantal; n++) {
    const t = n === 0 && eerst ? eerst : kiesBuurWaar(items);
    const lv = 2 + Math.floor(Math.random() * (maxLv - 1));
    const zelf = items.find(x => x.t === t && x.lv === lv);
    if (zelf) zelf.n++; else items.push({ t, lv, n: 1 });
  }
  const waarde = items.reduce((s, x) => s + x.n * Math.pow(3, x.lv - 1) * (x.t === 'zaad' || x.t === 'kip' ? 1 : 2), 0); // wat van gekocht land komt is meer waard
  const muntLv = waarde >= 18 ? 3 : waarde >= 6 ? 2 : 1;
  return { b: buur, items, m: muntLv };
}
function telOpVeld(t, lv) { return st.velden.reduce((n, v, l) => n + v.filter((d, i) => d && !st.misten[l][i] && d.t === t && d.lv === lv).length, 0); } // al je land telt mee
function orderKlaar(o) { return o.items.every(x => telOpVeld(x.t, x.lv) >= x.n); }
function tekenOrders() {
  while (st.orders.length < 3) st.orders.push(nieuweOrder());
  const wrap = $('#orders'); wrap.innerHTML = '';
  st.orders.forEach((o, idx) => {
    const buur = BUREN[o.b]; const klaar = orderKlaar(o);
    const el = document.createElement('div'); el.className = 'order' + (klaar ? ' klaar' : '');
    el.innerHTML = `<div class="order-buur" style="background:${buur.kleur}">${buur.naam.split(' ')[1][0]}</div>
      <div class="order-mid"><div class="order-naam">${buur.naam}</div><div class="order-items">${o.items.map(x => {
        const heb = Math.min(telOpVeld(x.t, x.lv), x.n);
        return `<div class="order-item${heb >= x.n ? ' heb' : ''}" title="${KETENS[x.t].namen[x.lv - 1]}"><img src="assets/${x.t}${x.lv}.webp" alt="${KETENS[x.t].namen[x.lv - 1]}"><span>${heb}/${x.n}</span></div>`;
      }).join('')}</div></div>
      <div class="order-beloning"><img src="assets/munt${o.m}.webp" alt="">${MUNTWAARDE[o.m - 1]}</div>`;
    const b = document.createElement('button'); b.className = 'knop knop-groen knop-klein'; b.textContent = 'Lever'; b.disabled = !klaar;
    b.addEventListener('click', () => lever(idx));
    el.appendChild(b); wrap.appendChild(el);
  });
  tekenBijzonder(wrap); tekenGebouwen(); tekenKar();
}
/* Bijzondere bestelling: van een buur met een afgemaakt huis. Hij wil iets uit een gebouw (brood, kaas) of iets van goud, en betaalt beter. Staat als 'buur-waar' in st.dp.w. */
const GOUD_LOON = 60;
const zoekRecept = k => { for (let g = 0; g < GEBOUWEN.length; g++) { const n = GEBOUWEN[g].recepten.findIndex(x => x.k === k); if (n >= 0) return { g, n, rc: GEBOUWEN[g].recepten[n] }; } return null; };
function bzLees(w) {
  const [b, k] = String(w || '').split('-'), H = MV_DORP.HUIZEN[+b]; if (!H || !k || !MV_DORP.klaar(st.dp, +b)) return null;
  const z = zoekRecept(k);
  if (z) return { b: +b, k, z, naam: z.rc.naam, loon: z.rc.prijs * 2, img: k, klaar: st.geb[z.g].p === z.n && gebKlaar(st.geb[z.g]), tip: `Maak dit in ${lidwoord(GEBOUWEN[z.g].naam)}.` };
  return gewildeSoorten().includes(k) ? { b: +b, k, naam: KETENS[k].namen[KETENS[k].max - 1], loon: GOUD_LOON, img: k + KETENS[k].max, klaar: heeftGoud(k), tip: 'Dit maak je door steeds drie dezelfde samen te voegen.' } : null;
}
function bzKeuzes() { // alleen wat hij echt kan maken
  const l = [];
  MV_DORP.HUIZEN.forEach((H, b) => { if (!MV_DORP.klaar(st.dp, b)) return;
    H.wens.forEach(k => { const z = zoekRecept(k); if (st.geb[z.g].heel && (!z.rc.land || st.velden[z.rc.land])) l.push(`${b}-${k}`, `${b}-${k}`); });
    gewildeSoorten().forEach(k => l.push(`${b}-${k}`)); });
  return l;
}
function bzNieuw(oud = '') { const l = bzKeuzes(), [b, k] = oud.split('-'), a = l.filter(x => x !== oud && x.split('-')[1] !== k), c = a.filter(x => x[0] !== b); st.dp.w = l.length ? kies(c.length && Math.random() < .8 ? c : a.length ? a : l) : ''; }
function tekenBijzonder(wrap) {
  let o = bzLees(st.dp.w); if (!o) { bzNieuw(); o = bzLees(st.dp.w); } if (!o) return;
  const H = MV_DORP.HUIZEN[o.b], el = document.createElement('div'); el.id = 'bz'; el.className = 'order bz' + (o.klaar ? ' klaar' : '');
  el.innerHTML = `<div class="order-buur bz-kop"><img src="assets/${H.kop}.webp" alt=""></div><div class="order-mid"><div class="order-naam">${H.naam} bestelt iets bijzonders</div><div class="bz-waar"><div class="order-item${o.klaar ? ' heb' : ''}"><img src="assets/${o.img}.webp" alt=""><span>${o.klaar ? 1 : 0}/1</span></div><b>${o.naam[0].toUpperCase() + o.naam.slice(1)}</b></div><p class="klein">${o.klaar ? 'Je hebt het. Lever het maar.' : o.tip}</p></div>
    <div class="bz-rechts"><div class="order-beloning"><img src="assets/munt1.webp" alt="munten">${o.loon}</div><button class="knop knop-groen knop-klein" data-lever ${o.klaar ? '' : 'disabled'}>Lever</button>${o.klaar ? '' : '<button class="knop knop-licht knop-klein" data-anders>Iets anders</button>'}</div>`;
  el.querySelector('[data-lever]').addEventListener('click', () => {
    const q = bzLees(st.dp.w); if (!q || !q.klaar) return;
    if (q.z) { st.geb[q.z.g].p = -1; st.geb[q.z.g].v = 0; } else haalVanVeld(q.k, KETENS[q.k].max, 1);
    st.munten += q.loon; bzNieuw(st.dp.w); tekenVoorraad(); geluid.munt(); bonk('#v-munten'); lisa(`${H.naam} is er heel blij mee. Je krijgt ${q.loon} munten.`); tekenOrders(); bewaarNu();
  });
  const an = el.querySelector('[data-anders]'); if (an) an.addEventListener('click', () => { bzNieuw(st.dp.w); geluid.plop(); tekenOrders(); bewaarNu(); });
  wrap.prepend(el);
}
function haalVanVeld(t, lv, nodig, laatste = 24) { // eerst van het land waar je bent, dan van de rest
  [st.land, ...st.velden.keys()].forEach(l => { const v = st.velden[l];
    for (let i = 0; i < N && nodig > 0; i++) if (!st.misten[l][i] && v[i] && v[i].t === t && v[i].lv === lv) { v[i] = null; nodig--; if (l === st.land) { tekenVak(i); laatste = i; } } });
  return laatste;
}
function lever(idx) {
  const o = st.orders[idx]; if (!orderKlaar(o)) return;
  let laatste = 24;
  o.items.forEach(x => { laatste = haalVanVeld(x.t, x.lv, x.n, laatste); });
  const muntPlek = zetOpVeld({ t: 'munt', lv: o.m }, laatste);
  if (muntPlek < 0) { st.munten += MUNTWAARDE[o.m - 1]; tekenVoorraad(); } // alles vol: meteen in de beurs
  st.ordersKlaar++;
  st.orders.splice(idx, 1, nieuweOrder());
  geluid.munt();
  lisa(`${BUREN[o.b].naam} is er blij mee! Tik op de munt om hem in je beurs te doen.`);
  tekenOrders(); bewaarNu();
}

/* ---------- de gouden kar: koopman Barend ruilt gouden waren voor edelstenen ---------- */
const KAR_GOED = 30; // na een ruil komt hij terug na zoveel goede antwoorden
const LETTER_T = Object.fromEntries(Object.entries(LETTER).map(([t, l]) => [l, t]));
const heeftGoud = t => telOpVeld(t, KETENS[t].max) > 0;
const karHier = () => st.introGezien && goedTotaal() >= st.kr.v;
const karNog = () => Math.max(0, st.kr.v - goedTotaal());
function leesKr(t) { const [v, w, d, n] = String(t || '').split('.'); return { v: +v || 0, w: [...(w || '')].filter(l => LETTER_T[l] && !'mj'.includes(l)).join(''), d: +d || 0, n: +n || 0 }; }
/* drie wensen. Wat hij al wilde blijft staan; hij wisselt wel naar goud dat er al ligt, zodat je nooit vastzit. */
function karWensen() {
  const k = st.kr; let w = [...k.w].map(l => LETTER_T[l]);
  if (!w.length || k.d !== dagNr() || (w.some(t => !heeftGoud(t)) && gewildeSoorten().some(t => heeftGoud(t) && !w.includes(t)))) { // nieuw goud wil hij meteen hebben
    const over = window.MV_TAALHULP.schud(gewildeSoorten().filter(t => !w.includes(t))), alles = [...w, ...over];
    w = [...alles.filter(heeftGoud), ...alles.filter(t => !heeftGoud(t))].slice(0, 3); k.w = w.map(t => LETTER[t]).join(''); k.d = dagNr();
  }
  return w;
}
function tekenKar() {
  const el = $('#kar'); if (!el) return; const hier = karHier(), kan = hier && karWensen().some(heeftGoud);
  el.hidden = !st.introGezien; el.classList.toggle('roept', kan); el.classList.toggle('weg', !hier);
  el.innerHTML = `<img src="assets/kar.webp" alt=""><span class="bh-tekst"><span class="plek-naam">De gouden kar</span><span class="geb-stand">${!hier ? `Komt terug na nog ${karNog()} goede ${karNog() === 1 ? 'antwoord' : 'antwoorden'}` : kan ? 'Jij hebt iets voor de koopman' : 'Koopman Barend zoekt goud'}</span></span>`;
}
function openKar() {
  if (sessie) return; audio(); openOefen('De gouden kar'); $('#oefen-status').innerHTML = '';
  if (!karHier()) { body.innerHTML = `<div class="gebouw-scherm"><img class="geb-foto" src="assets/kar.webp" alt=""><div class="geb-rechts"><p>Koopman Barend is op reis. Hij komt terug na nog <b>${karNog()}</b> goede ${karNog() === 1 ? 'antwoord' : 'antwoorden'}.</p><p>Maak intussen iets van goud. Daar geeft hij een edelsteen voor.</p></div></div>`; return; }
  const w = karWensen(), gekozen = new Set(), naam = t => KETENS[t].namen[KETENS[t].max - 1];
  body.innerHTML = `<div class="gebouw-scherm kar-scherm"><img class="geb-foto" src="assets/koopman.webp" alt="Koopman Barend"><div class="geb-rechts"><p>Goedendag. Ik zoek waren van goud. Geef je mij er één? Dan krijg jij een robijn. Voor meer goud geef ik een mooiere steen.</p>
    <div class="kar-wensen">${w.map(t => `<button class="kar-wens" data-w="${t}" aria-pressed="false" ${heeftGoud(t) ? '' : 'disabled'}><img src="assets/${t}${KETENS[t].max}.webp" alt=""><b>${naam(t)}</b><span>${heeftGoud(t) ? 'Tik om te geven' : 'Nog niet op je land'}</span></button>`).join('')}</div>
    <div class="kar-loon">${w.map((_, i) => `<div data-n="${i + 1}"><span>${i + 1} van goud</span><img src="assets/juweel${i + 1}.webp" alt=""><b>${KETENS.juweel.namen[i]}</b></div>`).join('')}</div>
    <button class="knop knop-oranje" id="kar-ruil" disabled>Ruil</button><p class="klein" id="kar-tip">${w.some(heeftGoud) ? 'Wat je geeft, gaat mee met de kar. Je mag ook wachten.' : 'De kar blijft staan tot je iets van goud hebt. Je hoeft je niet te haasten.'}</p></div></div>`;
  const ruil = $('#kar-ruil');
  body.querySelectorAll('.kar-wens').forEach(b => b.addEventListener('click', () => {
    const t = b.dataset.w; if (gekozen.has(t)) gekozen.delete(t); else gekozen.add(t);
    const aan = gekozen.has(t), n = gekozen.size; b.classList.toggle('aan', aan); b.setAttribute('aria-pressed', aan); b.lastChild.textContent = aan ? 'Deze geef je' : 'Tik om te geven'; geluid.plop();
    ruil.disabled = !n; ruil.textContent = n ? `Ruil voor een ${KETENS.juweel.namen[n - 1]}` : 'Ruil';
    body.querySelectorAll('.kar-loon div').forEach(d => d.classList.toggle('aan', +d.dataset.n === n));
  }));
  ruil.addEventListener('click', () => {
    const l = [...gekozen], n = l.length; if (!n || ruil.disabled || !karHier() || !l.every(heeftGoud)) return; ruil.disabled = true;
    let plek = 24; l.forEach(t => { plek = haalVanVeld(t, KETENS[t].max, 1, plek); }); // hierdoor is er altijd een vak vrij
    const d = { t: 'juweel', lv: n }; zetOpVeld(d, plek); const land = st.velden.findIndex(v => v.includes(d));
    st.kr = { v: goedTotaal() + KAR_GOED, w: '', d: 0, n: st.kr.n + 1 }; bewaarNu(); geluid.kist();
    sluitOefen(); if (land >= 0 && land !== st.land) gaNaarLand(land); const q = st.veld.indexOf(d); if (q >= 0) { tekenVak(q, true); wiebel(q); }
    lisa(`Een ${KETENS.juweel.namen[n - 1]} van koopman Barend. ${volgende(d) ? 'Twee dezelfde edelstenen worden samen een mooiere.' : ''}`);
  });
}
$('#kar').addEventListener('click', openKar);

/* ---------- mist ---------- */
function tekenMist() {
  const vlak = Math.floor(st.groeiTotaal / GROEI_PER_VLAK);
  const rest = st.groeiTotaal % GROEI_PER_VLAK;
  $('.mist-kaart').classList.toggle('weg', vlak >= MIST_VLAKKEN.length || st.land > 0);
  if (vlak >= MIST_VLAKKEN.length) { $('#mist-tekst').textContent = 'Dit stuk is helemaal vrij!'; $('#mist-balk').style.width = '100%'; return; }
  $('#mist-tekst').textContent = `nog ${GROEI_PER_VLAK - rest} goede antwoorden`;
  $('#mist-titel').textContent = st.mvNr > 1 ? `Mistveld ${st.mvNr}` : 'De mist trekt op';
  $('#mist-balk').style.width = (rest / GROEI_PER_VLAK * 100) + '%';
}
function groei(n) {
  const voor = Math.floor(st.groeiTotaal / GROEI_PER_VLAK);
  st.groeiTotaal += n;
  const na = Math.floor(st.groeiTotaal / GROEI_PER_VLAK);
  const nieuwVrij = [];
  for (let v = voor; v < Math.min(na, MIST_VLAKKEN.length); v++) MIST_VLAKKEN[v].forEach(i => { if (st.misten[0][i]) { st.misten[0][i] = false; nieuwVrij.push(i); } });
  return nieuwVrij;
}
function toonMistWeg(lijst) {
  if (!lijst.length) return;
  if (st.land) gaNaarLand(0);
  if (Math.floor(st.groeiTotaal / GROEI_PER_VLAK) >= MIST_VLAKKEN.length) setTimeout(nieuwMistveld, 2600);
  lijst.forEach(i => { tekenVak(i); const v = vakken[i]; v.classList.add('mist', 'mist-weg'); setTimeout(() => { v.classList.remove('mist', 'mist-weg'); tekenVak(i); }, 1400); });
  lisa('Kijk, de mist trekt op! Er is een nieuw stukje vallei vrijgekomen.');
}

/* ======================================================================
   HET KIPPENHOK — tafels en delen, met een verborgen niveau (M5 t/m E7)
   ====================================================================== */
const r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const kies = l => l[Math.floor(Math.random() * l.length)];
const fmt = n => String(n).replace('.', ',');

const SOORTEN_PER_NIVEAU = MV_TAFELS.soorten; // staat in niveau_meten.js
function tafelsVoorNiveau(niv) { return niv < 0 ? [1, 2, 5, 10, 2, 5, 10] : niv === 0 ? [2, 3, 4, 5, 10, 6, 7, 8, 9] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 6, 7, 8, 9]; }

/* elke som krijgt hid (de getallen, zoals 7x8) en hniv; met vast = die getallen komt precies dezelfde som terug */
function maakVraag(niv, soort, makkelijker = false, vast = null) {
  let hid = null;
  const g = maak => { const l = vast || maak(); hid = l.join('x'); return l; };
  const v = bouwSom(niv, soort, makkelijker, g);
  v.hid = hid; v.hniv = niv;
  return v;
}
const somUitId = (soort, id) => { try { const l = id.split('x').map(Number); return l.length > 1 && l.every(x => Number.isFinite(x)) ? maakVraag(0, soort, false, l) : null; } catch (e) { return null; } };
function bouwSom(niv, soort, makkelijker, g) {
  const eigen = MV_TAFELS.som(niv, soort, g); if (eigen) return eigen;
  const tf = makkelijker ? [2, 5, 10, 3, 4] : tafelsVoorNiveau(niv);
  const a0 = r(2, makkelijker ? 6 : 10), b0 = kies(tf);
  switch (soort) {
    case 'eieren': {
      const [n, doos] = g(() => [r(2, makkelijker ? 5 : 8), makkelijker ? kies([2, 5, 10]) : kies(niv < 0 ? [2, 5, 10] : niv === 0 ? [2, 3, 4, 5, 10] : [4, 6, 8, 10, 3, 5])]);
      return { soort, tekst: `${kies(['Opa Sjors', 'Bakker Mees', 'Buurvrouw Fatma'])} wil ${n} doosjes eieren. In elk doosje passen ${doos} eieren. Hoeveel eieren zijn dat samen?`,
        som: `${n} × ${doos} =`, ant: n * doos, plaatje: { type: 'doosjes', n, per: doos }, uitleg: uitlegKeer(n, doos) };
    }
    case 'keer': { const [a, b] = g(() => [a0, b0]); return { soort, som: `${a} × ${b} =`, ant: a * b, plaatje: { type: 'doosjes', n: a, per: b }, uitleg: uitlegKeer(a, b) }; }
    case 'ontbreekt': {
      const [q, p] = g(() => [r(2, makkelijker ? 6 : 10), makkelijker ? kies([2, 5, 10]) : b0]);
      return { soort, som: `… × ${p} = ${p * q}`, ant: q, vraagVorm: 'ontbreekt', p, q,
        plaatje: { type: 'doosjes', n: q, per: p }, uitleg: `Welk getal keer ${p} is ${p * q}? Tel in sprongen van ${p}: ${sprongen(p, q)}. Dat zijn ${q} sprongen, dus ${q} × ${p} = ${p * q}.` };
    }
    case 'verdeel': {
      const [per, mand] = g(() => [r(2, makkelijker ? 5 : 8), makkelijker ? kies([2, 5]) : kies([2, 3, 4, 5])]);
      return { soort, tekst: `Lisa heeft ${mand * per} eieren. Ze verdeelt ze eerlijk over ${mand} mandjes. Hoeveel eieren komen er in elk mandje?`,
        som: `${mand * per} : ${mand} =`, ant: per, plaatje: { type: 'mandjes', totaal: mand * per, mand }, uitleg: `Leg steeds één ei in elk mandje, tot ze op zijn. Of denk aan de tafel van ${mand}: ${per} × ${mand} = ${mand * per}. Dus komen er ${per} in elk mandje.` };
    }
    case 'deel': {
      const [q, p] = g(() => [r(2, makkelijker ? 6 : 10), makkelijker ? kies([2, 5, 10]) : b0]);
      return { soort, som: `${p * q} : ${p} =`, ant: q, plaatje: { type: 'doosjes', n: q, per: p }, uitleg: `${p * q} : ${p} betekent: hoe vaak past ${p} in ${p * q}? Denk aan de tafel van ${p}: ${q} × ${p} = ${p * q}. Dus ${p * q} : ${p} = ${q}.` };
    }
    case 'tientallen': {
      const [keer, x, y1] = g(() => [Math.random() < .5 ? 1 : 0, r(2, 9), r(2, 9)]);
      if (keer) { const y = y1 * 10; return { soort, som: `${x} × ${y} =`, ant: x * y, uitleg: `${x} × ${y} is ${x} × ${y / 10} tientallen. ${x} × ${y / 10} = ${x * y / 10}, dus ${x * y / 10} tientallen = ${x * y}.` }; }
      const y = y1; return { soort, som: `${x * y * 10} : ${x} =`, ant: y * 10, uitleg: `Denk zonder de nul: ${x * y} : ${x} = ${y}. Er stonden tientallen, dus het antwoord is ${y * 10}.` };
    }
    case 'keer2': { const [x, y] = g(() => [r(12, 19), r(3, 9)]); return { soort, som: `${x} × ${y} =`, ant: x * y, uitleg: `Splits ${x} in 10 en ${x - 10}. 10 × ${y} = ${10 * y} en ${x - 10} × ${y} = ${(x - 10) * y}. Samen ${x * y}.` }; }
    case 'deel2': { const [q, y] = g(() => [r(11, 19), kies([2, 3, 4, 5, 6])]); const x = y * q; return { soort, som: `${x} : ${y} =`, ant: q, uitleg: `Splits ${x} in ${y * 10} en ${x - y * 10}. ${y * 10} : ${y} = 10 en ${x - y * 10} : ${y} = ${q - 10}. Samen ${q}.` }; }
    case 'rest': {
      const [vol, doos, over] = g(() => { const d = kies([4, 6, 8, 5]); return [r(3, 9), d, r(1, d - 1)]; }), tot = doos * vol + over;
      return { soort, tekst: `Er liggen ${tot} eieren. In een doosje passen er ${doos}. Hoeveel doosjes kun je helemaal vol maken?`, som: `${tot} : ${doos} = … rest …`, ant: vol,
        uitleg: `${vol} × ${doos} = ${vol * doos}, dat past. ${vol + 1} × ${doos} = ${(vol + 1) * doos}, dat is te veel. Er blijven ${over} eieren over. Dus ${vol} volle doosjes.` };
    }
    case 'keer3': { const [x, y] = g(() => [kies([12, 15, 25, 11, 14, 21]), kies([12, 13, 15, 16, 24, 25])]); return { soort, som: `${x} × ${y} =`, ant: x * y, uitleg: `Splits ${y} in ${Math.floor(y / 10) * 10} en ${y % 10}. ${x} × ${Math.floor(y / 10) * 10} = ${x * Math.floor(y / 10) * 10} en ${x} × ${y % 10} = ${x * (y % 10)}. Samen ${x * y}.` }; }
    case 'deel3': { const [q, y] = g(() => [r(21, 69), kies([3, 4, 6, 7, 8])]); const x = y * q; const h = Math.floor(q / 10) * 10; return { soort, som: `${x} : ${y} =`, ant: q, uitleg: `Splits ${x} in ${h * y} en ${x - h * y}. ${h * y} : ${y} = ${h} en ${x - h * y} : ${y} = ${q - h}. Samen ${q}.` }; }
    case 'nullen': {
      const [x, y, nx, ny] = g(() => [r(2, 9), r(2, 9), kies([10, 100]), kies([10, 100])]);
      const ant = x * nx * y * ny, nul = String(nx).length - 1 + String(ny).length - 1;
      return { soort, som: `${x * nx} × ${y * ny} =`, ant, uitleg: `Eerst zonder nullen: ${x} × ${y} = ${x * y}. Dan de nullen erachter: dat zijn er ${nul}. Dus ${ant}.` };
    }
    case 'komma': {
      const v = g(() => kies([[0.5, kies([8, 12, 14, 18, 22])], [1.5, kies([4, 6, 8, 10])], [2.5, kies([4, 6, 8])], [0.25, kies([8, 12, 16])]]));
      const ant = v[0] * v[1];
      const u = v[0] === 0.5 ? `0,5 is de helft. De helft van ${v[1]} is ${ant}.` : v[0] === 0.25 ? `0,25 is een kwart. Een kwart van ${v[1]} is ${ant}.` : `${fmt(v[0])} × ${v[1]} = ${Math.floor(v[0])} × ${v[1]} + de helft van ${v[1]} = ${Math.floor(v[0]) * v[1]} + ${v[1] / 2} = ${ant}.`;
      return { soort, som: `${fmt(v[0])} × ${v[1]} =`, ant, uitleg: u };
    }
    case 'deel4': { const [q, y] = g(() => [r(3, 9) * 10, kies([20, 30, 40, 60])]); return { soort, som: `${y * q} : ${y} =`, ant: q, uitleg: `Streep bij allebei een nul weg: ${y * q / 10} : ${y / 10} = ${q}. Het antwoord blijft hetzelfde.` }; }
  }
}
function sprongen(p, q) { const l = []; for (let k = 1; k <= q; k++) l.push(k * p); return l.join(', '); }
function uitlegKeer(a, b) {
  if (a <= 3 || b <= 2) return `${a} × ${b} betekent ${a} keer ${b}: ${Array(a).fill(b).join(' + ')} = ${a * b}.`;
  if (a === 5 || b === 5 || a === 10 || b === 10) return `Tel ${a} keer een sprong van ${b}: ${sprongen(b, a)}. Dus ${a} × ${b} = ${a * b}.`;
  const hulp = a > 5 ? 5 : 2;
  return `Weet je ${hulp} × ${b}? Dat is ${hulp * b}. Dan nog ${a - hulp} × ${b} = ${(a - hulp) * b} erbij. Samen ${a * b}.`;
}

/* fouten herhalen: een woord dat fout ging komt terug, eerst dezelfde dag, dan na 1 dag en dan na 4 dagen.
   Drie keer in één keer goed: van de lijst. Opgeslagen als code + niveau + stap + dag ~ woord. */
const HW_CODE = { dictee: 'd', kies: 'k', meervoud: 'm', ww: 'w', wwvt: 'v', wwvd: 'x', betekenis: 'b', welkwoord: 'l', synoniem: 'y', tegendeel: 't', uitdrukking: 'u', welkeuitdr: 'r', flits: 'f',
  eieren: 'E', keer: 'K', ontbreekt: 'O', verdeel: 'V', deel: 'D', tientallen: 'T', keer2: 'A', deel2: 'B', rest: 'R', keer3: 'C', deel3: 'F', nullen: 'N', komma: 'M', deel4: 'G', dubbel: 'I', helft: 'H', tienkeer: 'J', maaltien: 'L', handig: 'S', rondkeer: 'P', ronddeel: 'Q', wwbijv: 'j', wwsterk: 's', wwvoor: 'p', voegsel: 'g', meerduidig: 'z', groep: 'i' };
const isSom = soort => /[A-Z]/.test(HW_CODE[soort] || '');
const HW_SOORT = Object.fromEntries(Object.entries(HW_CODE).map(([a, b]) => [b, a]));
const HW_GROEP = { kies: 'dictee', welkwoord: 'betekenis', welkeuitdr: 'uitdrukking', eieren: 'keer', verdeel: 'deel' }; // zelfde woord, andere vraagvorm
const HW_OND = { dictee: 'spelling', kies: 'spelling', meervoud: 'spelling', ww: 'spelling', wwvt: 'spelling', wwvd: 'spelling', wwvoor: 'spelling', wwsterk: 'spelling', wwbijv: 'spelling', flits: 'snel' };
const HW_WISSEL = { betekenis: 'welkwoord', welkwoord: 'betekenis', uitdrukking: 'welkeuitdr', welkeuitdr: 'uitdrukking' };
const HW_MAX = 40, HW_MAX_SOM = 30, HW_WACHT = [0, 1, 4];
const hwOnd = soort => isSom(soort) ? 'tafels' : HW_OND[soort] || 'woorden', hwGroep = soort => HW_GROEP[soort] || soort;
const hwTekst = l => l.map(x => `${HW_CODE[x.s]}${x.n < 0 ? 'e' : x.n}${x.f}${x.d}~${x.id}`).join('|');
const leesHw = t => String(t || '').split('|').map(x => { const m = /^([a-zA-Z])([0-5e])([0-2])(\d+)~(.+)$/.exec(x); return m && HW_SOORT[m[1]] ? { s: HW_SOORT[m[1]], n: m[2] === 'e' ? -1 : +m[2], f: +m[3], d: +m[4], id: m[5] } : null; }).filter(Boolean);
let vraagTel = 0;
function onthoud(v, goed) {
  vraagTel++;
  if (v && v.nid && !goed) MV_NIEUW.terug(v.nid); // nieuwe opgave fout: komt later weer vooraan
  if (!v || v.hid == null) return;
  const i = st.hw.findIndex(x => x.id === v.hid && hwGroep(x.s) === hwGroep(v.soort)), x = st.hw[i];
  if (!goed) {
    if (x) { x.f = 0; x.d = dagNr(); x.tel = vraagTel; return; }
    const som = isSom(v.soort), soortgenoten = st.hw.filter(y => isSom(y.s) === som); // sommen en woorden hebben elk hun eigen ruimte
    if (soortgenoten.length >= (som ? HW_MAX_SOM : HW_MAX)) { const weg = soortgenoten.reduce((b, y) => (y.f > b.f ? y : b)); st.hw = st.hw.filter(y => y !== weg); } // vol: het best bekende eruit
    st.hw.push({ s: v.soort, n: v.hniv, f: 0, d: dagNr(), id: v.hid, tel: vraagTel });
  } else if (x && x.d <= dagNr() && vraagTel - (x.tel || -9) > 2) {
    x.f++;
    if (x.f >= HW_WACHT.length) { st.hw.splice(i, 1); if (isSom(x.s)) st.hks++; else st.hk++; } else { x.d = dagNr() + HW_WACHT[x.f]; x.tel = vraagTel; }
  }
}
function herhaalVraag(ond) { // een woord dat aan de beurt is, of null
  if (sessie.soort === 'show' || sessie.netHerhaald) return null;
  const o = ondState(ond), l = st.hw.filter(x => hwOnd(x.s) === ond && x.d <= dagNr() && x.n <= o.niv + 1 && vraagTel - (x.tel || -9) > 2);
  if (!l.length || Math.random() > .65) return null;
  const x = l.sort((a, b) => a.d - b.d)[Math.floor(Math.random() * Math.min(4, l.length))];
  const soort = x.f > 0 && HW_WISSEL[x.s] ? HW_WISSEL[x.s] : x.s;
  const v = isSom(soort) ? somUitId(soort, x.id) : REKEN[ond].maak(x.n, soort, { sessie, gelezen: st.tl, herhaal: x.id });
  if (!v || v.hid !== x.id) { st.hw = st.hw.filter(y => y !== x); return null; } // woord bestaat niet meer
  v.hniv = x.n; v.terug = true; sessie.vorige = soort;
  return v;
}

/* verborgen niveau: omhoog bij 8 van de laatste 10 goed, omlaag bij 3 of minder van de laatste 8 */
function registreer(goed) {
  const t = ondState(sessie.ond);
  onthoud(sessie.vraag, goed);
  t.laatst = dagNr(); t.tot = (t.tot || 0) + 1; if (goed) t.goed = (t.goed || 0) + 1;
  st.gr[sessie.ond] = ((st.gr[sessie.ond] || '') + grTeken(t.niv, goed)).slice(-GR_MAX);
  t.hist.push(goed ? 1 : 0); if (t.hist.length > 10) t.hist.shift();
  const som = t.hist.reduce((a, b) => a + b, 0);
  if (t.hist.length >= 10 && som >= 8 && t.niv < NIVEAUS.length - 1) { t.niv++; t.hist = []; return 'omhoog'; }
  if (t.hist.length >= 8 && t.hist.slice(-8).reduce((a, b) => a + b, 0) <= 3 && t.niv > (t.start || 0) - 1 && t.niv > NIV_LAAG) { t.niv--; t.hist = []; return 'omlaag'; }
  return null;
}

/* ---------- oefenscherm ---------- */
const oefen = $('#oefen'), body = $('#oefen-body');
let sessie = null;
$('#oefen-sluit').addEventListener('click', () => sluitOefen());

function openOefen(titel) { $('.oefen-doos').classList.remove('ts-vol'); $('#oefen-titel').textContent = titel; oefen.hidden = false; document.body.style.overflow = 'hidden'; if (document.activeElement) document.activeElement.blur(); $('.oefen-doos').focus(); }
function sluitOefen() {
  if (sessie && ((sessie.soort === 'bestelling' && !sessie.klus && sessie.uitslag.length >= 3) || (['race', 'tractor'].includes(sessie.soort) && sessie.goed >= 3))) telRonde(); // halverwege weglopen telt ook
  if (sessie && sessie.timer) clearInterval(sessie.timer);
  oefen.hidden = true; document.body.style.overflow = ''; sessie = null; MV_GITAAR.stop();
  lisa(standaardTip()); tekenAlles(); bewaarNu();
  if (gitaarMist.length) { const m = gitaarMist; gitaarMist = []; toonMistWeg(m); }
}

function startBestelling(ond = 'tafels', klus = null) {
  audio(); if (!klus && missieEerst()) return toonMissie(PLEK[ond].naam.toLowerCase()); if (!klus && rust(ond)) return toonRust(ond);
  sessie = { soort: 'bestelling', ond, klus, nr: 0, totaal: klus ? ((REKEN[ond] && REKEN[ond].klusVragen) || KLUS_VRAGEN) : ond === 'snel' ? 10 : 6, uitslag: [], energie: 0, nuMakkelijker: null };
  openOefen(klus ? `Klus ${klus.nr} van ${st.klussen.lijst.length}: ${PLEK[ond].klus}` : PLEK[ond].klus); volgendeVraag();
}
function soortenVoor(ond, niv) { return ond === 'tafels' ? SOORTEN_PER_NIVEAU[niv] : REKEN[ond].soorten[niv]; }
function kiesSoort() {
  const o = ondState(sessie.ond);
  let lijst = soortenVoor(sessie.ond, o.niv);
  // soorten die laatst lastig waren komen vaker terug
  const lastig = [...new Set(lijst)].filter(x => (o.fouten[x] || 0) > 0);
  if (lastig.length && Math.random() < .35) lijst = lastig;
  // niet twee keer hetzelfde na elkaar
  let s; let tries = 0;
  do { s = kies(lijst); tries++; } while (sessie.vorige === s && tries < 5);
  sessie.vorige = s; return s;
}
function volgendeVraag() {
  if (sessie.soort === 'show' && sessie.nr >= sessie.totaal) return eindeShow();
  if (sessie.nr >= sessie.totaal) return eindeBestelling();
  if (sessie.soort === 'show') sessie.ond = sessie.lijst[sessie.nr];
  let v;
  const o = ondState(sessie.ond);
  if (sessie.nuMakkelijker) { v = maakAlgemeen(sessie.ond, o.niv, sessie.nuMakkelijker, true); v.makkelijker = true; sessie.nuMakkelijker = null; }
  else v = herhaalVraag(sessie.ond) || maakAlgemeen(sessie.ond, o.niv, kiesSoort());
  sessie.netHerhaald = !!v.terug;
  const terug = v.terug;
  if (v.spreek && !heeftClip(v.clip) && !stemKan() && v.zonderStem) v = v.zonderStem;
  v.terug = terug;
  if (v.flits) { v.flitsMs = Math.round(o.flitsMs || REKEN.snel.flitsStart[o.niv]); if (st.lh.flits) v.flitsMs = Math.max(400, Math.round(v.flitsMs * 1.5)); if (v.flitsKeer) v.flitsMs *= v.flitsKeer; }
  sessie.vraag = v; sessie.poging = 0; sessie.invoer = '';
  tekenStatus(); tekenVraag();
}
function maakAlgemeen(ond, niv, soort, makkelijker = false) {
  if (ond === 'tafels') return maakVraag(niv, soort, makkelijker);
  const R = REKEN[ond];
  const ctx = { sessie, gelezen: st.tl };
  if (makkelijker && niv > NIV_LAAG) { const lager = R.soorten[niv - 1]; return R.maak(niv - 1, lager.includes(soort) ? soort : kies(lager), ctx); }
  return R.maak(niv, soort, ctx);
}
function tekenStatus() {
  if (sessie.soort === 'race') return;
  const s = $('#oefen-status'); s.innerHTML = '';
  for (let k = 0; k < sessie.totaal; k++) {
    const u = sessie.uitslag[k];
    if (sessie.soort === 'show') { s.insertAdjacentHTML('beforeend', `<span class="stip ${u != null ? 'gedaan' : k === sessie.nr ? 'nu' : ''}"></span>`); continue; }
    s.insertAdjacentHTML('beforeend', `<span class="stip ${u === 1 ? 'goed' : u === 0 ? 'mis' : k === sessie.nr ? 'nu' : ''}"></span>`);
  }
}
function hulpStand(soort) { const h = st.tafels.hulp[soort]; return h == null ? 1 : h; } // 0 = plaatje, 1 = getallen, 2 = kaal
function tekenVraagRekenen() {
  const v = sessie.vraag;
  if (v.leestekst || v.invoer === 'letters' || v.flits || TAAL_KEYS.includes(sessie.ond)) return tekenVraagTaal();
  const vak = `<span class="antwoord-vak ${v.vorm === 'geld' ? 'geld ' : ''}${sessie.invoer ? '' : 'leeg'}" id="invoer">${sessie.invoer || '?'}</span>`;
  const eh = v.eenheid ? ` <span class="eenheid">${v.eenheid}</span>` : '';
  const voor = v.vorm === 'geld' ? '<span class="eenheid euro">€</span> ' : '';
  let somRegel = '';
  if (!v.keuzes) {
    if (v.som && v.som.includes('□')) somRegel = v.som.replace('□', voor + vak + eh);
    else if (v.som) somRegel = `${v.som} ${voor}${vak}${eh}`;
    else somRegel = `${voor}${vak}${eh}`;
  } else if (v.som) somRegel = `<span class="som-zin">${v.som}</span>`;
  const lang = (v.tekst || '').length > 90 || !!v.svg;
  body.innerHTML = `
    <div class="vraag-wrap ${v.keuzes ? 'met-keuzes' : ''}">
      <div>
        ${v.tekst ? `<p class="vraag-tekst">${v.tekst}</p>${voorleesKnop(v)}` : ''}
        ${v.svg ? `<div class="tekening-wrap">${v.svg}</div>` : ''}
        ${somRegel ? `<div class="som ${lang || (v.som && v.som.length > 18) ? 'som-klein' : ''}" aria-live="polite">${somRegel}</div>` : ''}
        ${v.keuzes ? keuzeHTML(v) : ''}
        <div class="terugkoppeling" id="terug" aria-live="polite"></div>
      </div>
      ${v.keuzes ? '' : toetsenHTML()}
    </div>`;
  if (v.keuzes) body.querySelectorAll('.keuze-knop').forEach(b => b.addEventListener('click', () => kiesKeuze(b)));
  else koppelToetsen();
  koppelVoorlees(v);
}
function keuzeHTML(v) {
  if (v.keuzeSvg) return `<div class="keuze-knoppen keuze-plaat">${v.keuzes.map((k, i) => `<button class="keuze-knop" data-i="${i}" aria-label="Antwoord ${k}"><span class="plaat-letter">${k}</span>${v.keuzeSvg[i]}</button>`).join('')}</div>`;
  return `<div class="keuze-knoppen">${v.keuzes.map((k, i) => `<button class="keuze-knop" data-i="${i}">${k}</button>`).join('')}</div>`;
}
function kiesKeuze(b) {
  if (!sessie || sessie.wacht || b.disabled) return;
  sessie.invoer = sessie.vraag.keuzes[+b.dataset.i]; sessie.gekozen = b;
  controleer();
}
function antTekst(v) { if (v.invoer === 'letters') return v.ant; return v.vorm === 'geld' ? window.MV_HULP.E(v.ant) : fmt(v.ant); }
function antTonen(v) { return v.keuzes ? v.ant : v.vorm === 'geld' ? '€ ' + antTekst(v) : antTekst(v) + (v.eenheid ? ' ' + v.eenheid : ''); }
function tekenVraag() {
  const v = sessie.vraag;
  if (sessie.ond !== 'tafels') return tekenVraagRekenen();
  const toonPlaatje = v.plaatje && (hulpStand(v.soort) === 0 || v.makkelijker) && st.tafels.niv <= 2;
  body.innerHTML = `
    <div class="vraag-wrap">
      <div>
        ${v.tekst && hulpStand(v.soort) < 2 || v.tekst && ['verdeel', 'rest', 'eieren'].includes(v.soort) ? `<p class="vraag-tekst">${v.tekst}</p>` : ''}
        ${toonPlaatje ? plaatjeHTML(v.plaatje) : ''}
        ${!v.tekst || !(hulpStand(v.soort) < 2 || ['verdeel', 'rest', 'eieren'].includes(v.soort)) ? `<p class="vraag-tekst klein-instructie">${v.vraagVorm === 'ontbreekt' ? 'Welk getal hoort op de plek van het vraagteken?' : 'Reken uit.'}</p>` : ''}
        <div class="som" aria-live="polite">${somHTML(v)}</div>
        <div class="terugkoppeling" id="terug" aria-live="polite"></div>
      </div>
      ${toetsenHTML()}
    </div>`;
  koppelToetsen();
}
function somHTML(v) {
  const vak = `<span class="antwoord-vak ${sessie.invoer ? '' : 'leeg'}" id="invoer">${sessie.invoer || '?'}</span>`;
  if (v.vraagVorm === 'ontbreekt') return `${vak} × ${v.p} = ${v.p * v.q}`;
  if (v.soort === 'rest') return `${v.som.replace(' = … rest …', '')} → ${vak} <span class="klein">volle doosjes</span>`;
  return `${v.som} ${vak}`;
}
function plaatjeHTML(p) {
  const ei = '<img src="assets/kip1.webp" alt="">';
  if (p.type === 'doosjes') {
    if (p.n * p.per > 60) return '';
    const kol = p.per <= 5 ? p.per : Math.ceil(p.per / 2);
    return `<div class="plaatje" aria-label="${p.n} doosjes met elk ${p.per} eieren">${Array(p.n).fill(`<div class="doosje" style="grid-template-columns:repeat(${kol},22px)">${ei.repeat(p.per)}</div>`).join('')}</div>`;
  }
  if (p.type === 'mandjes') {
    return `<div class="losse-eieren" aria-label="${p.totaal} eieren">${ei.repeat(p.totaal)}</div>
      <div class="plaatje">${Array(p.mand).fill('<div class="mandje"></div>').join('')}</div>`;
  }
  return '';
}
function toetsenHTML() {
  const t = [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="toets" data-t="${n}">${n}</button>`).join('');
  return `<div class="toetsen">${t}<button class="toets toets-weg" data-t="weg" aria-label="Wis">⌫</button><button class="toets" data-t="0">0</button><button class="toets toets-weg" data-t=",">,</button></div>`;
}
function koppelToetsen() {
  body.querySelectorAll('.toets').forEach(b => b.addEventListener('click', () => druk(b.dataset.t)));
}
function druk(t) {
  if (!sessie || sessie.wacht || (sessie.soort === 'race' && !sessie.timer)) return;
  if (t === 'ok') return controleer();
  if (t === 'weg') sessie.invoer = sessie.invoer.slice(0, -1);
  else if (sessie.invoer.length < 6) { if (t === ',' && sessie.invoer.includes(',')) return; sessie.invoer += t; }
  const el = $('#invoer'); if (el) { el.textContent = sessie.invoer || '?'; el.classList.toggle('leeg', !sessie.invoer); }
  // zelf nakijken zodra het antwoord net zo lang is als het goede antwoord
  if (t !== 'weg' && sessie.vraag && !sessie.vraag.keuzes && sessie.invoer.length >= antTekst(sessie.vraag).length) {
    sessie.wacht = true;
    setTimeout(() => { if (!sessie || (sessie.soort === 'race' && !sessie.timer)) return; sessie.wacht = false; controleer(); }, 300);
  }
}
window.addEventListener('keydown', e => {
  if (sessie && sessie.soort === 'tocht' && e.key !== 'Escape') return; // tocht.js luistert zelf
  if (oefen.hidden) return;
  if (e.key === 'Escape') return sluitOefen();
  if (sessie && sessie.soort === 'tractor' && sessie.timer) { if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'j') { e.preventDefault(); return antwoordTractor(1); } if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'n') { e.preventDefault(); return antwoordTractor(0); } }
  if (sessie && $('.letters')) {
    if (sessie.wacht && e.key === 'Enter') { const v = $('.terugkoppeling + button'); if (v) { e.preventDefault(); v.click(); } return; }
    if (e.key === 'Backspace') { e.preventDefault(); return drukLetter('weg'); }
    if (/^[a-zA-Zëïéèöü']$/.test(e.key)) { e.preventDefault(); return drukLetter(e.key.toLowerCase()); }
    return;
  }
  if (sessie && sessie.vraag && sessie.vraag.keuzes && /^[1-4]$/.test(e.key)) { const b = body.querySelector(`.keuze-knop[data-i="${+e.key - 1}"]`); if (b && !b.disabled && !b.hidden) { e.preventDefault(); kiesKeuze(b); } return; }
  if (!sessie || !$('.toetsen')) return;
  if (['Enter', ' ', 'Backspace'].includes(e.key) || /^[0-9,.]$/.test(e.key)) e.preventDefault();
  if (sessie.wacht && e.key === 'Enter') { const v = $('.terugkoppeling + button'); if (v) v.click(); return; }
  if (/^[0-9]$/.test(e.key)) druk(e.key);
  else if (e.key === ',' || e.key === '.') druk(',');
  else if (e.key === 'Backspace') druk('weg');
  else if (e.key === 'Enter') druk('ok');
});
function waarde(s) { return s === '' ? NaN : Number(s.replace(',', '.')); }

function controleer() {
  if (sessie.soort === 'race') return controleerRace();
  if (sessie.soort === 'show') return controleerShow();
  const v = sessie.vraag, terug = $('#terug');
  if (sessie.invoer === '') return;
  const goed = v.keuzes || v.invoer === 'letters' ? sessie.invoer === v.ant : Math.abs(waarde(sessie.invoer) - v.ant) < 1e-9;
  const t = ondState(sessie.ond);
  if (v.flits && sessie.poging === 0) { const ms = v.flitsMs / (v.flitsKeer || 1), basis = st.lh.flits ? ms / 1.5 : ms; t.flitsMs = Math.round(Math.max(150, Math.min(1600, (basis || 800) * (goed ? .9 : 1.15)))); }
  if (v.keuzes && sessie.gekozen) sessie.gekozen.classList.add(goed ? 'goed' : 'fout');
  if (goed) {
    const e = sessie.poging === 0 ? 2 : 1;
    st.energie += e; sessie.energie += e; groeiNa(1); tekenVoorraad(); bonk('#pil-energie');
    sessie.uitslag[sessie.nr] = sessie.poging === 0 ? 1 : 0.5;
    t.reeks++; if (t.reeks >= 3) t.fouten[v.soort] = 0;
    // hulp afbouwen na 4 goed op rij in deze soort
    t.goedOpRij = t.goedOpRij || {}; t.goedOpRij[v.soort] = (t.goedOpRij[v.soort] || 0) + 1;
    if (sessie.ond === 'tafels' && t.goedOpRij[v.soort] >= 4 && hulpStand(v.soort) < 2) { t.hulp[v.soort] = hulpStand(v.soort) + 1; t.goedOpRij[v.soort] = 0; }
    const stap = registreer(sessie.poging === 0);
    geluid.goed();
    terug.className = 'terugkoppeling goed';
    terug.textContent = (v.terug && sessie.poging === 0 ? 'Deze was eerst lastig, en nu weet je hem.' : kies(['Goed zo!', 'Precies!', 'Top, dat klopt.', 'Ja! Lekker bezig.', 'Helemaal goed.'])) + ` +${e} energie`;
    if (stap === 'omhoog') sessie.omhoog = true;
    sessie.wacht = true; bewaarNu();
    setTimeout(() => { sessie.wacht = false; sessie.nr++; volgendeVraag(); }, 1100);
    return;
  }
  sessie.poging++;
  t.reeks = 0; t.goedOpRij = t.goedOpRij || {}; t.goedOpRij[v.soort] = 0;
  if (sessie.poging === 1) {
    geluid.bijna();
    terug.className = 'terugkoppeling bijna'; terug.textContent = 'Net niet. Kijk nog eens goed en probeer het nog een keer.';
    if (v.keuzes) { if (sessie.gekozen) sessie.gekozen.disabled = true; sessie.invoer = ''; return; }
    sessie.invoer = '';
    if (v.invoer === 'letters') { tekenLetterVakjes(); return; }
    const el = $('#invoer'); el.textContent = '?'; el.classList.add('leeg');
    return;
  }
  // tweede keer fout: antwoord + korte uitleg
  registreer(false);
  sessie.uitslag[sessie.nr] = 0;
  t.fouten[v.soort] = (t.fouten[v.soort] || 0) + 1;
  terug.className = 'terugkoppeling uitleg';
  terug.innerHTML = v.soort === 'leestekens' ? `Zo is het goed:<br><b>${v.ant}</b><br>${v.uitleg}` : `Het antwoord is <b>${antTonen(v)}</b>. ${v.uitleg}`;
  if (v.invoer === 'letters') { sessie.invoer = v.ant; tekenLetterVakjes(true); }
  else { const el = $('#invoer'); if (el) { el.textContent = antTekst(v); el.classList.remove('leeg'); } }
  if (v.keuzes) body.querySelectorAll('.keuze-knop').forEach(b => { b.disabled = true; if (v.keuzes[+b.dataset.i] === v.ant) b.classList.add('goed'); });
  sessie.wacht = true; bewaarNu();
  const knop = document.createElement('button'); knop.className = 'knop knop-groen'; knop.textContent = 'Verder'; knop.style.marginTop = '10px';
  terug.after(knop);
  knop.addEventListener('click', () => {
    sessie.wacht = false;
    if (t.fouten[v.soort] >= 2) { t.fouten[v.soort] = 1; if (sessie.ond === 'tafels') t.hulp[v.soort] = 0; toonLisaUitleg(v); }
    else { sessie.nr++; volgendeVraag(); }
  });
  knop.focus();
}
function groeiNa(n) { sessie.mistVrij = (sessie.mistVrij || []).concat(groei(n)); }

function toonLisaUitleg(v) {
  body.innerHTML = `<div class="lisa-uitleg"><img class="kop" src="assets/lisa_kop.webp" alt="Boerin Lisa">
    <div class="ballon" style="flex:1"><div class="ballon-naam">Boerin Lisa</div>
    <p>Deze soort ${sessie.ond === 'tafels' ? 'sommen' : 'vragen'} is nog een beetje lastig. Geeft niks, zo gaat het:</p>
    <p>${v.uitleg}</p>
    ${v.plaatje && v.plaatje.type === 'doosjes' && v.plaatje.n * v.plaatje.per <= 60 ? plaatjeHTML(v.plaatje) : ''}${v.svg && !v.svg.startsWith('<table') ? `<div class="tekening-wrap klein">${v.svg}</div>` : ''}
    ${v.keuzeSvg && v.soort !== 'puzzel' ? `<p>Dit is de goede:</p><div class="tekening-wrap klein">${v.keuzeSvg[v.keuzes.indexOf(v.ant)]}</div>` : ''}
    <p>We doen er nu eentje die wat makkelijker is.</p>
    <div class="ballon-knoppen"><button class="knop knop-groen" id="uitleg-ok">Ik snap het</button></div></div></div>`;
  $('#uitleg-ok').addEventListener('click', () => { sessie.nr++; sessie.nuMakkelijker = v.soort; if (sessie.nr >= sessie.totaal) sessie.totaal++; volgendeVraag(); });
  $('#uitleg-ok').focus();
}

function eindeBestelling() {
  const afw = telRonde();
  if (sessie.klus) return eindeKlus();
  const goed = sessie.uitslag.filter(x => x === 1).length;
  const kist = zetOpVeld({ t: 'kist' }, 24);
  tekenAlles();
  const mistTekst = sessie.mistVrij && sessie.mistVrij.length ? '<p>En kijk: er is mist opgetrokken!</p>' : '';
  body.innerHTML = `<div class="einde">
    <img class="groot" src="assets/kist.webp" alt="">
    <h3>${PLEK[sessie.ond].klus} klaar!</h3>
    <p>Je hebt <b>${sessie.energie} energie</b> verdiend${kist >= 0 ? ' en er staat een voorraadkist op je veld' : ''}. ${goed >= sessie.totaal - 1 ? 'Wat ging dat goed!' : 'Goed doorgezet!'}</p>
    ${mistTekst}${afw}
    <div class="knoppen">
      ${nogKnop(sessie.ond, 'nog-een')}
      <button class="knop knop-groen" id="naar-veld">Naar de boerderij</button>
    </div></div>`;
  $('#oefen-status').innerHTML = '';
  const vrij = sessie.mistVrij || [];
  const ond = sessie.ond; $('#nog-een').addEventListener('click', () => { startBestelling(ond); });
  $('#naar-veld').addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); if (!vrij.length && !st.geb.some(gebKlaar)) lisa('Tik op de voorraadkist op je veld om hem open te maken.'); });
  $('#naar-veld').focus();
  bewaarNu();
}

/* ---------- eierrace: 1 minuut tafels tegen je eigen record ---------- */
function startRace() {
  audio(); if (missieEerst()) return toonMissie('de Eierrace'); if (rust('tafels')) return toonRust('tafels');
  openOefen('Eierrace');
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/kip2.webp" alt="">
    <h3>Eierrace</h3><p>Maak in één minuut zoveel mogelijk tafelsommen. Je racet tegen je eigen record${st.raceRecord ? ` van <b>${st.raceRecord}</b>` : ''}.<br>Elke goede som geeft 1 energie.</p>
    <div class="knoppen"><button class="knop knop-oranje" id="race-start">Start!</button></div></div>`;
  $('#oefen-status').innerHTML = '';
  $('#race-start').addEventListener('click', () => {
    sessie = { soort: 'race', goed: 0, eind: Date.now() + 60000, invoer: '', energie: 0 };
    $('#oefen-status').innerHTML = '<span class="race-klok" id="klok">60</span>';
    sessie.timer = setInterval(() => {
      const s = Math.max(0, Math.ceil((sessie.eind - Date.now()) / 1000));
      const k = $('#klok'); if (k) k.textContent = s;
      if (s <= 0) eindeRace();
    }, 200);
    raceVraag();
  });
  $('#race-start').focus();
}
function raceVraag() {
  const niv = st.tafels.niv;
  const tf = niv < 0 ? [1, 2, 5, 10] : niv === 0 ? [2, 3, 4, 5, 10] : [2, 3, 4, 5, 6, 7, 8, 9, 10];
  const a = r(1, 10), b = kies(tf);
  const deel = niv >= 1 && Math.random() < .3;
  sessie.vraag = deel ? { soort: 'deel', hid: `${a}x${b}`, som: `${a * b} : ${b} =`, ant: a } : (Math.random() < .5 ? { soort: 'keer', hid: `${a}x${b}`, som: `${a} × ${b} =`, ant: a * b } : { soort: 'keer', hid: `${b}x${a}`, som: `${b} × ${a} =`, ant: a * b });
  sessie.vraag.hniv = niv;
  sessie.invoer = '';
  body.innerHTML = `<div class="vraag-wrap"><div>
    <p class="vraag-tekst">Goed: <b id="race-goed">${sessie.goed}</b>${st.raceRecord ? ` &nbsp;·&nbsp; record: ${st.raceRecord}` : ''}</p>
    <div class="som">${sessie.vraag.som} <span class="antwoord-vak leeg" id="invoer">?</span></div>
    <div class="terugkoppeling" id="terug"></div></div>${toetsenHTML()}</div>`;
  koppelToetsen();
}
function controleerRace() {
  if (sessie.invoer === '') return;
  const terug = $('#terug');
  if (waarde(sessie.invoer) === sessie.vraag.ant) {
    sessie.goed++; st.energie++; sessie.energie++; geluid.goed(); tekenVoorraad();
    sessie.mistVrij = (sessie.mistVrij || []).concat(groei(1));
    raceVraag();
  } else {
    onthoud(sessie.vraag, false); // komt later rustig terug in het kippenhok
    geluid.bijna(); terug.className = 'terugkoppeling bijna'; terug.textContent = `Het was ${sessie.vraag.ant}. Volgende!`;
    sessie.wacht = true;
    setTimeout(() => { if (sessie && sessie.soort === 'race') { sessie.wacht = false; raceVraag(); } }, 900);
  }
}
function eindeRace() {
  clearInterval(sessie.timer); sessie.timer = null; const afw = sessie.goed >= 3 ? telRonde() : '';
  const record = sessie.goed > st.raceRecord;
  const oud = st.raceRecord;
  if (record) st.raceRecord = sessie.goed;
  if (record && sessie.goed >= 5) zetOpVeld({ t: 'kist' }, 24);
  const vrij = sessie.mistVrij || [];
  sessie.wacht = true;
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/${record ? 'kip5' : 'kip3'}.webp" alt="">
    <h3>${record ? 'Nieuw record!' : 'Tijd is om!'}</h3>
    <p>Je had er <b>${sessie.goed}</b> goed${record && oud ? ` (je oude record was ${oud})` : !record && oud ? `. Je record is ${oud}` : ''}. Je verdiende <b>${sessie.energie} energie</b>.${record && sessie.goed >= 5 ? ' Er staat een voorraadkist op je veld als beloning.' : ''}</p>${afw}
    <div class="knoppen">${nogKnop('tafels', 'race-nog')}<button class="knop knop-groen" id="naar-veld">Naar de boerderij</button></div></div>`;
  $('#oefen-status').innerHTML = '';
  $('#race-nog').addEventListener('click', () => startRace());
  $('#naar-veld').addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); });
  tekenRecord(); bewaarNu();
}


/* ======================================================================
   TAAL: stem, letters, leestekst, flitswoorden
   ====================================================================== */
let nlStem = null;
function kiesStem() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices();
  nlStem = vs.find(v => /^nl[-_]NL/i.test(v.lang) && /google|xander|claire|ellen|fenna|colette/i.test(v.name)) || vs.find(v => /^nl[-_]NL/i.test(v.lang)) || vs.find(v => /^nl/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { kiesStem(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', kiesStem); }
function heeftClip(c) { return !!(c && window.MV_CLIPS && window.MV_CLIPS[c]); }
function stemKan() { return !!nlStem || /[?&]stem=test/.test(location.search); }
// één vaste audiospeler: iPad/iPhone staan geluid pas toe na een eerste tik
const clipAudio = new Audio(); clipAudio.preload = 'auto';
let ontgrendeld = false;
function ontgrendel() {
  if (ontgrendeld) return; ontgrendeld = true;
  try { clipAudio.src = 'stem/stil.mp3'; clipAudio.play().catch(() => { ontgrendeld = false; }); } catch (e) {}
  try { if ('speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u); } } catch (e) {}
  audio();
}
document.addEventListener('pointerdown', ontgrendel, true);
document.addEventListener('keydown', ontgrendel, true);
function spreek(tekst, clip) {
  try { clipAudio.pause(); } catch (e) {}
  const viaStem = () => {
    if (!nlStem) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(tekst); u.voice = nlStem; u.lang = nlStem.lang; u.rate = 0.85;
    speechSynthesis.speak(u);
  };
  if (heeftClip(clip)) { clipAudio.src = 'stem/' + clip + '.mp3?v=2'; clipAudio.currentTime = 0; const p = clipAudio.play(); if (p) p.catch(viaStem); }
  else viaStem();
}
const LETTER_RIJEN = ['qwertyuiop', 'asdfghjkl', "zxcvbnm'"];
function letterBordHTML() {
  const rij = l => `<div class="letter-rij">${[...l].map(c => `<button class="letter" data-l="${c}">${c}</button>`).join('')}</div>`;
  return `<div class="letterbord">${LETTER_RIJEN.map(rij).join('')}<div class="letter-rij"><button class="letter" data-l="ë">ë</button><button class="letter" data-l="ï">ï</button><button class="letter" data-l="ö">ö</button><button class="letter" data-l="ü">ü</button><button class="letter letter-weg" data-l="weg" aria-label="Wis">⌫ wis</button></div></div>`;
}
function tekenLetterVakjes(toon) {
  const v = sessie.vraag, w = $('.letters'); if (!w) return;
  const ant = [...v.ant], inv = [...sessie.invoer];
  w.innerHTML = ant.map((c, i) => `<span class="lvak ${i === inv.length && !toon ? 'nu' : ''} ${toon ? 'toon' : ''}">${inv[i] || ''}</span>`).join('');
}
function drukLetter(l) {
  if (!sessie || sessie.wacht || !sessie.vraag || sessie.vraag.invoer !== 'letters') return;
  const v = sessie.vraag, inv = [...sessie.invoer];
  if (l === 'weg') inv.pop();
  else if (inv.length < [...v.ant].length) inv.push(l);
  sessie.invoer = inv.join(''); tekenLetterVakjes();
  const t = $('#terug'); if (t && t.classList.contains('bijna')) { t.className = 'terugkoppeling'; t.textContent = ''; }
  if (inv.length === [...v.ant].length) {
    sessie.wacht = true;
    setTimeout(() => { if (!sessie) return; sessie.wacht = false; controleer(); }, 350);
  }
}
function tekenVraagTaal() {
  const v = sessie.vraag;
  const luister = v.spreek ? `<button class="knop knop-licht luister" id="luister">&#128264; Luister nog eens</button>` : voorleesKnop(v);
  const kern = `
    ${v.tekst ? `<p class="vraag-tekst">${v.tekst}</p>` : ''}
    ${luister}
    ${v.flits ? `<div class="flits-vak" id="flits"><span class="flits-klaar">Let op…</span></div>` : ''}
    ${v.som ? `<div class="taal-zin">${v.som}</div>` : ''}
    ${v.invoer === 'letters' ? `<div class="letters" aria-live="polite"></div>` : ''}
    ${v.keuzes ? `<div class="keuze-knoppen ${v.lang || v.keuzes.some(k => k.length > 22) ? 'keuze-lang' : ''} ${v.soort === 'leestekens' || v.soort === 'teken' ? 'keuze-lt' : ''} ${v.flits && v.flits.length > 10 ? 'keuze-flits' : ''}" ${v.flits ? 'hidden' : ''}>${v.keuzes.map((k, i) => `<button class="keuze-knop" data-i="${i}">${v.soort === 'teken' ? k.replace(/^(\S)  /, '<span class="lt-groot">$1</span> ') : k}</button>`).join('')}</div>` : ''}
    <div class="terugkoppeling" id="terug" aria-live="polite"></div>`;
  if (v.leestekst) {
    body.innerHTML = `<div class="lees-wrap">
      <article class="leestekst" tabindex="0">${st.lh.voorlees && stemKan() ? '<button class="knop knop-klein knop-licht voorlees" id="lees-tekst">&#128264; Lees de tekst voor</button>' : ''}<h3>${v.leestekst.titel}</h3>${leestekstHtml(v.leestekst)}</article>
      <div class="lees-vraag">${kern}</div></div>`;
  } else {
    body.innerHTML = `<div class="vraag-wrap taal-wrap">${kern}${v.invoer === 'letters' ? letterBordHTML() : ''}</div>`;
  }
  body.querySelectorAll('.keuze-knop').forEach(b => b.addEventListener('click', () => kiesKeuze(b)));
  body.querySelectorAll('.letter').forEach(b => b.addEventListener('click', () => drukLetter(b.dataset.l)));
  if (v.invoer === 'letters') tekenLetterVakjes();
  koppelVoorlees(v);
  if (v.spreek) { $('#luister').addEventListener('click', () => spreek(v.spreek, v.clip)); setTimeout(() => { if (sessie && sessie.vraag === v) spreek(v.spreek, v.clip); }, 350); }
  if (v.flits) {
    sessie.wacht = true;
    const f = $('#flits');
    setTimeout(() => {
      if (!sessie || sessie.vraag !== v) return;
      f.innerHTML = `<span class="flits-woord">${v.flits}</span>`;
      setTimeout(() => {
        if (!sessie || sessie.vraag !== v) return;
        f.innerHTML = `<span class="flits-klaar">${v.soort === 'groep' ? 'Wat stond er?' : 'Welk woord zag je?'}</span>`;
        const k = body.querySelector('.keuze-knoppen'); if (k) k.hidden = false;
        sessie.wacht = false;
      }, v.flitsMs || 800);
    }, 900);
  }
}

/* ---------- Tractorrace: zinnen lezen, klopt het? ---------- */
function startTractor() {
  audio(); if (missieEerst()) return toonMissie('de tractorschuur'); if (rust('snel')) return toonRust('snel');
  openOefen('Tractorrace');
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/tractor.webp" alt="">
    <h3>Tractorrace</h3><p>Lees zo veel mogelijk zinnen in één minuut. Klopt de zin? Tik op <b>Klopt</b>. Klopt hij niet? Tik op <b>Klopt niet</b>.<br>Bij elke goede zin rijdt je tractor een stukje verder${st.trRecord ? `. Je record is <b>${st.trRecord}</b>` : ''}.</p>
    <div class="knoppen"><button class="knop knop-oranje" id="tr-start">Start</button></div></div>`;
  $('#oefen-status').innerHTML = '';
  $('#tr-start').addEventListener('click', () => {
    const niv = Math.max(0, ondState('snel').niv);
    const pool = window.MV_TAAL.snel && window.MV_TAALHULP.schud(window.MV_TAALDATA.ZINNEN_KLOPT.filter(z => (z[2] || 0) <= niv + 1));
    sessie = { soort: 'tractor', goed: 0, fout: 0, eind: Date.now() + 60000, pool, i: 0, energie: 0 };
    $('#oefen-status').innerHTML = '<span class="race-klok" id="klok">60</span>';
    sessie.timer = setInterval(() => {
      const sec = Math.max(0, Math.ceil((sessie.eind - Date.now()) / 1000));
      const k = $('#klok'); if (k) k.textContent = sec;
      if (sec <= 0) eindeTractor();
    }, 200);
    tractorZin();
  });
  $('#tr-start').focus();
}
function tractorZin() {
  if (sessie.i >= sessie.pool.length) { sessie.pool = window.MV_TAALHULP.schud(sessie.pool); sessie.i = 0; }
  const z = sessie.pool[sessie.i++]; sessie.zin = z;
  const doel = Math.max(st.trRecord, 12);
  const pos = Math.min(100, sessie.goed / doel * 100);
  body.innerHTML = `<div class="tractor-wrap">
    <div class="baan"><div class="baan-vlag" style="left:${Math.min(100, st.trRecord / doel * 100)}%" ${st.trRecord ? '' : 'hidden'} title="record"></div><img class="baan-tractor" src="assets/tractor.webp" alt="" style="left:${pos}%"></div>
    <p class="vraag-tekst">Goed: <b>${sessie.goed}</b>${st.trRecord ? ` &nbsp;·&nbsp; record: ${st.trRecord}` : ''}</p>
    <div class="tractor-zin">${z[0]}</div>
    <div class="knoppen"><button class="knop knop-groen groot-knop" id="tr-ja">Klopt</button><button class="knop knop-rood groot-knop" id="tr-nee">Klopt niet</button></div>
    <div class="terugkoppeling" id="terug"></div></div>`;
  $('#tr-ja').addEventListener('click', () => antwoordTractor(1));
  $('#tr-nee').addEventListener('click', () => antwoordTractor(0));
}
function antwoordTractor(ja) {
  if (!sessie || sessie.soort !== 'tractor' || !sessie.timer || sessie.wacht) return;
  const goed = (sessie.zin[1] ? 1 : 0) === ja;
  if (goed) { sessie.goed++; st.energie++; sessie.energie++; geluid.goed(); tekenVoorraad(); sessie.mistVrij = (sessie.mistVrij || []).concat(groei(1)); tractorZin(); }
  else {
    sessie.fout++; geluid.bijna(); sessie.wacht = true;
    const t = $('#terug'); t.className = 'terugkoppeling bijna'; t.textContent = sessie.zin[1] ? 'Deze zin klopte wel. Volgende.' : 'Deze zin klopte niet. Volgende.';
    setTimeout(() => { if (sessie && sessie.soort === 'tractor') { sessie.wacht = false; if (sessie.timer) tractorZin(); } }, 1100);
  }
}
function eindeTractor() {
  clearInterval(sessie.timer); sessie.timer = null; const afw = sessie.goed >= 3 ? telRonde() : '';
  const oud = st.trRecord, record = sessie.goed > oud;
  if (record) st.trRecord = sessie.goed;
  if (record && sessie.goed >= 5) zetOpVeld({ t: 'kist' }, 24);
  const vrij = sessie.mistVrij || [];
  sessie.wacht = true;
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/tractor.webp" alt="">
    <h3>${record ? 'Nieuw record' : 'De minuut is om'}</h3>
    <p>Je las <b>${sessie.goed}</b> zinnen goed${sessie.fout ? ` en ${sessie.fout} niet goed` : ''}${record && oud ? ` (je oude record was ${oud})` : !record && oud ? `. Je record is ${oud}` : ''}. Je verdiende <b>${sessie.energie} energie</b>.${record && sessie.goed >= 5 ? ' Er staat een voorraadkist op je veld als beloning.' : ''}</p>${afw}
    <div class="knoppen">${nogKnop('snel', 'tr-nog')}<button class="knop knop-groen" id="naar-veld">Naar de boerderij</button></div></div>`;
  $('#oefen-status').innerHTML = '';
  $('#tr-nog').addEventListener('click', () => startTractor());
  $('#naar-veld').addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); });
  bewaarNu();
}

/* ---------- Leesminuut: hardop woorden lezen ---------- */
function startLeesminuut() {
  audio(); if (missieEerst()) return toonMissie('de tractorschuur'); if (rust('snel')) return toonRust('snel');
  openOefen('Leesminuut');
  const niv = ondState('snel').niv, voorstel = niv <= 1 ? 1 : niv <= 3 ? 2 : 3;
  const rec = k => { const l = st.lm[k] || []; return l.length ? Math.max(...l) : 0; };
  const uitleg = { 1: 'korte woorden', 2: 'woorden met meer medeklinkers', 3: 'lange woorden' };
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/tractor.webp" alt="">
    <h3>Leesminuut</h3><p>Lees de woorden <b>hardop</b>, van links naar rechts. Lees zo snel als je kunt, maar wel goed. Het leukst is als iemand meeluistert.<br>Na één minuut tik je op het laatste woord dat je las.</p>
    <div class="knoppen">${[1, 2, 3].map(k => `<button class="knop ${k === voorstel ? 'knop-oranje' : 'knop-licht'}" data-kaart="${k}">Kaart ${k}<span class="klein"> · ${uitleg[k]}${rec(k) ? ` · record ${rec(k)}` : ''}</span></button>`).join('')}</div></div>`;
  $('#oefen-status').innerHTML = '';
  body.querySelectorAll('[data-kaart]').forEach(b => b.addEventListener('click', () => leesKaart(+b.dataset.kaart)));
}
function leesKaart(k) {
  const woorden = window.MV_TAALDATA.LEESKAART[k];
  sessie = { soort: 'leesmin', kaart: k, eind: 0, woorden, klaar: false };
  body.innerHTML = `<div class="lm-wrap"><p class="vraag-tekst" id="lm-tip">Klaar om te lezen? Tik op Start en begin meteen bij het eerste woord.</p>
    <div class="lm-kaart lm-wacht" id="lm-kaart">${woorden.map((w, i) => `<span class="lm-w" data-i="${i}">${w}</span>`).join('')}</div>
    <div class="knoppen"><button class="knop knop-oranje" id="lm-start">Start</button><button class="knop knop-licht" id="lm-alles" hidden>Ik heb alles gelezen</button></div></div>`;
  $('#lm-start').addEventListener('click', () => {
    $('#lm-start').hidden = true; $('#lm-alles').hidden = false;
    $('#lm-kaart').classList.remove('lm-wacht');
    $('#lm-tip').textContent = 'Lees hardop. Van links naar rechts.';
    sessie.begin = Date.now(); sessie.eind = Date.now() + 60000;
    $('#oefen-status').innerHTML = '<span class="race-klok" id="klok">60</span>';
    sessie.timer = setInterval(() => {
      const sec = Math.max(0, Math.ceil((sessie.eind - Date.now()) / 1000));
      const kk = $('#klok'); if (kk) kk.textContent = sec;
      if (sec <= 0) stopLeesminuut(false);
    }, 200);
  });
  $('#lm-alles').addEventListener('click', () => { if (Date.now() - sessie.begin < 20000) { $('#lm-tip').textContent = 'Lees eerst alle woorden hardop. Pas daarna tik je hier.'; return; } stopLeesminuut(true); });
  $('#lm-kaart').addEventListener('click', e => {
    const w = e.target.closest('.lm-w'); if (!w || !sessie || !sessie.klaar) return;
    uitslagLeesminuut(+w.dataset.i + 1, 60);
  });
}
function stopLeesminuut(alles) {
  if (!sessie || sessie.klaar) return;
  clearInterval(sessie.timer); sessie.timer = null; sessie.klaar = true;
  geluid.goed();
  $('#oefen-status').innerHTML = '';
  if (alles) { const sec = Math.max(20, (Date.now() - sessie.begin) / 1000); return uitslagLeesminuut(sessie.woorden.length, sec); }
  $('#lm-alles').hidden = true;
  $('#lm-tip').innerHTML = '<b>Stop.</b> Tik op het laatste woord dat je las.';
  $('#lm-kaart').classList.add('lm-kies');
}
function uitslagLeesminuut(n, sec) {
  const perMin = Math.round(n * 60 / sec);
  const lijst = st.lm[sessie.kaart] = (st.lm[sessie.kaart] || []);
  const oud = lijst.length ? Math.max(...lijst) : 0;
  lijst.push(perMin); if (lijst.length > 8) lijst.shift();
  const e = Math.min(10, Math.max(1, Math.round(perMin / 10)));
  st.energie += e; tekenVoorraad(); groeiNa(Math.min(3, e));
  const record = perMin > oud, afw = telRonde();
  sessie.wacht = true;
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/tractor.webp" alt="">
    <h3>${record && oud ? 'Nieuw record' : 'Goed gelezen'}</h3>
    <p>Je las <b>${perMin}</b> woorden in een minuut van kaart ${sessie.kaart}${record && oud ? ` (je oude record was ${oud})` : !record ? `. Je record is ${oud}` : ''}. Je verdiende <b>${e} energie</b>.</p>${afw}
    <div class="knoppen">${nogKnop('snel', 'lm-nog')}<button class="knop knop-groen" id="naar-veld">Naar de boerderij</button></div></div>`;
  $('#lm-nog').addEventListener('click', () => startLeesminuut());
  $('#naar-veld').addEventListener('click', () => sluitOefen());
  bewaarNu();
}


/* ======================================================================
   SPELERS, LEESHULP, ONTDEKKINGSBOEK en MISTVELDEN
   ====================================================================== */
const leesCookie = leesOpslag;
// welke speler nu speelt: een cookie die verdwijnt als de browser sluit
function sessieSpeler() { return koekLees('mv_speler'); }
function zetSessieSpeler(id) { koekZet('mv_speler', id, true); }
let gewisseld = false;
function kiesSpeler() {
  const q = new URLSearchParams(location.search);
  const qs = (q.get('speler') || '').toLowerCase();
  let id = SPELERS[qs] && !gewisseld ? qs : null;
  if (!id) id = sessieSpeler();
  if (SPELERS[id]) { zetSpeler(id); zetSessieSpeler(id); return start(); }
  const k = $('#kies-speler'); k.hidden = false; tekenCodeTip();
  const lijst = $('#speler-kaarten'); lijst.innerHTML = '';
  Object.entries(SPELERS).forEach(([sid, p]) => {
    const c = leesCookie(sid);
    const b = document.createElement('button'); b.className = 'speler-kaart';
    b.innerHTML = `<img src="assets/${sid === 'finn' ? 'tractor_blauw' : 'tractor'}.webp" alt=""><span class="speler-naam">${p.naam}</span><span class="klein">${c ? `${c.e} energie · ${(c.bk || '').length / 2} ontdekkingen` : 'Nieuwe boerderij'}</span>`;
    b.addEventListener('click', () => { k.hidden = true; zetSpeler(sid); zetSessieSpeler(sid); audio(); start(); });
    lijst.appendChild(b);
  });
}
$('#btn-wissel').addEventListener('click', () => {
  if (sessie) return;
  bewaarNu();
  zetSessieSpeler(''); gewisseld = true; geladen = false;
  if (clipAudio) clipAudio.pause();
  resetSt(); kiesSpeler();
});

const metOpen = s => s.replace(/\[(\d)\]/g, '<span class="open-plek">$1</span>');
function leestekstHtml(t) {
  const alineas = t.tekst.split(/\n+/), kort = alineas.length > 7; // gedicht of woordenboek: regels dicht op elkaar
  return `<div class="${kort ? 'regels' : ''}">${alineas.map(a => `<p>${/^Tekst \d:/.test(a) ? `<b>${a}</b>` : metOpen(a)}</p>`).join('')}</div>`
    + (t.stappen ? `<ol class="stappen">${t.stappen.map(s => `<li>${s}</li>`).join('')}</ol>` : '')
    + (t.tabel ? `<div class="tabel-scroll"><table class="lees-tabel"><thead><tr>${t.tabel.kop.map(k => `<th>${k}</th>`).join('')}</tr></thead><tbody>${t.tabel.rijen.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : '');
}
function leestekstStem(t) {
  return [t.titel, t.tekst.replace(/\[(\d)\]/g, ' puntje puntje ').replace(/\n+/g, ' '), ...(t.stappen || []).map((s, i) => `Stap ${i + 1}. ${s}`),
    ...(t.tabel ? t.tabel.rijen.map(r => r.map((c, i) => `${t.tabel.kop[i]}: ${c}`).join(', ')) : [])].join('. ');
}
function zetLeeshulp(aan) { st.lh = { ruim: !!aan, voorlees: !!aan, flits: !!aan }; }
function pasLeeshulpToe() { document.body.classList.toggle('ruim', !!st.lh.ruim); }
function platteTekst(h) { const d = document.createElement('div'); d.innerHTML = String(h || '').replace(/<span class="gat">.*?<\/span>/g, ', puntje puntje, '); return d.textContent.replace(/\s+/g, ' ').trim(); }
function voorleesTekst(v) {
  const delen = [v.tekst];
  if (sessie && sessie.ond === 'spelling') return platteTekst(v.tekst); // bij spelling alleen de opdracht, anders verklap je het antwoord
  if (v.som && !v.flits) delen.push(v.som);
  if (v.keuzes && !v.flits) delen.push(v.keuzes.map((k, i) => `${i + 1}: ${k}`).join('. '));
  return delen.filter(Boolean).map(platteTekst).join('. ');
}
function voorleesKnop(v) {
  if (!st.lh.voorlees || !stemKan() || v.flits || !v.tekst) return '';
  return `<button class="knop knop-klein knop-licht voorlees" id="voorlees">&#128264; Lees voor</button>`;
}
function koppelVoorlees(v) {
  const b = $('#voorlees'); if (b) b.addEventListener('click', () => spreek(voorleesTekst(v)));
  const t = $('#lees-tekst'); if (t) t.addEventListener('click', () => spreek(leestekstStem(v.leestekst)));
}
function openLeeshulp() {
  if (sessie) return;
  openOefen('Leeshulp');
  $('#oefen-status').innerHTML = '';
  const rij = (k, kop, uit) => `<label class="schakel"><input type="checkbox" data-lh="${k}" ${st.lh[k] ? 'checked' : ''}><span class="schakel-bol"></span><span><b>${kop}</b><br><span class="klein">${uit}</span></span></label>`;
  body.innerHTML = `<div class="leeshulp">
    <p>Hier zet je hulp bij het lezen aan of uit. Dit geldt alleen voor ${SPELER}.</p>
    ${rij('ruim', 'Grotere letters en meer ruimte', 'Teksten en vragen worden groter, met meer ruimte tussen letters, woorden en regels.')}
    ${rij('voorlees', 'Voorleesknop', stemKan() ? 'Bij teksten en vragen komt een knop om ze te laten voorlezen. Bij spelling wordt alleen de opdracht voorgelezen.' : 'Dit apparaat heeft geen Nederlandse voorleesstem, dus deze knop werkt hier niet.')}
    ${rij('flits', 'Flitswoorden langer in beeld', 'Flitswoorden blijven anderhalf keer zo lang staan.')}
    <div class="knoppen"><button class="knop knop-groen" id="lh-klaar">Klaar</button></div></div>`;
  body.querySelectorAll('[data-lh]').forEach(c => c.addEventListener('change', () => { st.lh[c.dataset.lh] = c.checked; pasLeeshulpToe(); bewaarNu(); }));
  $('#lh-klaar').addEventListener('click', () => sluitOefen());
}
$('#btn-leeshulp').addEventListener('click', openLeeshulp);

let geladen = false;
function ontdek(d) {
  const c = LETTER[d.t] + d.lv;
  if (st.boek.includes(c)) return;
  st.boek += c;
  if (d.lv >= 2 && st.introGezien && geladen) setTimeout(() => lisa(`Nieuw in je ontdekkingsboek: ${KETENS[d.t].namen[d.lv - 1]}.`), 900);
  bewaarNu();
}
function openBoek() {
  if (sessie) return;
  openOefen('Ontdekkingsboek');
  const dicht = LANDEN.slice(st.velden.length).map(l => l.soort), ketens = Object.entries(KETENS).filter(([t]) => !dicht.includes(t));
  const totaal = ketens.reduce((a, [, k]) => a + k.max, 0);
  $('#oefen-status').innerHTML = `<span class="klein boek-teller">${st.boek.length / 2} van ${totaal}</span>`;
  const titels = { zaad: 'Op de akker', kip: 'In het kippenhok', munt: 'In de beurs', juweel: 'In de schatkamer', wortel: 'Op het wortelveld', koe: 'In de koeienwei', zon: 'In het zonnebloemenveld', schaap: 'In de schapenwei', mais: 'Op het maisveld', varken: 'In de varkenswei', appel: 'In de boomgaard' };
  body.innerHTML = `<div class="boek">${ketens.map(([t, k]) => `<section class="boek-rij"><h3>${titels[t] || t}</h3><div class="boek-items">${k.namen.map((n, i) => {
    const ok = st.boek.includes(LETTER[t] + (i + 1));
    return `<figure class="boek-item ${ok ? '' : 'onbekend'}"><img src="assets/${t}${i + 1}.webp" alt=""><figcaption>${ok ? n : '?'}</figcaption></figure>`;
  }).join('<span class="boek-pijl">›</span>')}</div></section>`).join('')}
    <p class="klein">Sleep drie dezelfde dingen bij elkaar om iets nieuws te ontdekken. Bij edelstenen zijn twee dezelfde genoeg.</p></div>`;
}
$('#btn-boek').addEventListener('click', openBoek);

/* ======================================================================
   LAND KOPEN: met munten en goede antwoorden
   ====================================================================== */
let muntTip = false;
const lidwoord = n => n[0].toLowerCase() + n.slice(1);
const goedVoorLand = () => Math.max(0, goedTotaal() - st.landGoed);
function kanKopen() { const l = LANDEN[st.velden.length]; return !!l && st.munten >= l.prijs && goedVoorLand() >= l.goed; }
function tekenLanden() {
  veldEl.dataset.land = LANDEN[st.land].k;
  const b = $('#land-balk'); b.classList.toggle('veel', st.velden.length > 3); // veel land: alleen het huidige land met naam
  b.innerHTML = LANDEN.slice(0, st.velden.length).map((l, i) => `<button class="land-tab ${i === st.land ? 'nu' : ''}" data-land="${i}" aria-label="${l.naam}" title="${l.naam}" ${i === st.land ? 'aria-current="true"' : ''}><img src="assets/${l.img}.webp" alt=""><span>${l.kort || l.naam.replace(/^(De|Het) /, '').replace(/^./, c => c.toUpperCase())}</span></button>`).join('')
    + '<button class="land-tab land-kaart-knop" id="btn-kaart" aria-label="Kaart van de vallei"><span>Kaart</span></button>';
  b.querySelectorAll('[data-land]').forEach(x => x.addEventListener('click', () => { if (+x.dataset.land !== st.land) { gaNaarLand(+x.dataset.land); geluid.plop(); lisa(LAND_TIP[LANDEN[st.land].k]); } }));
  $('#btn-kaart').addEventListener('click', openKaart);
}
const LAND_TIP = {
  thuis: 'Weer thuis op de boerderij.',
  wortel: 'Tik op de zak voor wortelzaadjes. Drie dezelfde bij elkaar worden samen iets beters.',
  koe: 'Tik op de hooibaal, dan komt er een kalfje. Een melkkoe of een stier kan ook een kalfje lokken.',
  zon: 'Tik op de pot voor zonnepitten. Drie dezelfde bij elkaar groeien uit tot iets moois.',
  schaap: 'Tik op de voerbak, dan komt er een lammetje. Een schaap of een ram kan ook een lammetje lokken.',
  mais: 'Tik op de mand voor maiskorrels. Drie dezelfde bij elkaar groeien uit tot een maisplant.',
  varken: 'Tik op de ton met voer, dan komt er een biggetje. Een varken of een beer kan ook een biggetje lokken. Een beer is een mannetjesvarken.',
  appel: 'Tik op de krat met appels voor appelpitten. Drie dezelfde bij elkaar groeien uit tot een appelboom.',
};
function gaNaarLand(i) { if (!st.velden[i]) return; st.land = i; tekenAlles(); bewaarNu(); }
function beginLand(l) {
  const v = new Array(N).fill(null), zet = (r, k, d) => { v[r * KOL + k] = d; };
  zet(3, 3, { t: l.zak });
  zet(2, 2, { t: l.soort, lv: 1 }); zet(2, 4, { t: l.soort, lv: 1 }); zet(4, 3, { t: l.soort, lv: 1 });
  zet(5, 1, { t: 'kist' }); zet(1, 5, { t: 'munt', lv: 2 }); zet(6, 4, { t: 'munt', lv: 1 });
  [[0, 0], [0, 3], [5, 6], [7, 2]].forEach(([r, k]) => zet(r, k, { t: 'rots' }));
  [[0, 6], [3, 0], [6, 5], [7, 6]].forEach(([r, k]) => zet(r, k, { t: 'stronk' }));
  [[1, 1], [4, 6], [6, 0], [7, 4]].forEach(([r, k]) => zet(r, k, { t: 'struik' }));
  return v;
}
function koopLand() {
  if (!kanKopen()) return;
  bewaarNu(); maakKopie(SID, 'voor het kopen van land');
  const n = st.velden.length, l = LANDEN[n];
  st.munten -= l.prijs; st.landGoed = goedTotaal();
  st.velden.push(beginLand(l)); st.misten.push(new Array(N).fill(false));
  if (st.orders.length) st.orders.splice(st.orders.length - 1, 1, nieuweOrder(l.soort)); // een van de buren wil het meteen proberen
  sluitOefen(); gaNaarLand(n); geluid.kist();
  vakken.forEach(v => { v.classList.add('mist', 'mist-weg'); }); setTimeout(() => { vakken.forEach(v => v.classList.remove('mist-weg')); for (let i = 0; i < N; i++) tekenVak(i); }, 1400);
  lisa(`De mist is weg! ${l.naam} is nu van jou. ${LAND_TIP[l.k]}`);
}
function openKaart() {
  if (sessie) return;
  openOefen('De vallei');
  $('#oefen-status').innerHTML = `<span class="klein boek-teller">Je hebt ${st.munten} munten</span>`;
  const n = st.velden.length;
  const balk = (img, heb, nodig, tekst) => `<div class="land-eis ${heb >= nodig ? 'ok' : ''}"><img src="assets/${img}.webp" alt=""><div><span>${Math.min(heb, nodig)} van ${nodig} ${tekst}</span><div class="balk"><div class="balk-vul" style="width:${Math.min(100, heb / nodig * 100)}%"></div></div></div></div>`;
  const kaart = (l, i) => {
    if (i < n) return `<section class="land van-jou"><img class="land-img" src="assets/${l.img}.webp" alt=""><h3>${l.naam}</h3><p class="klein">Van jou</p><button class="knop knop-groen knop-klein" data-ga="${i}">Ga erheen</button></section>`;
    if (i > n) return `<section class="land dicht"><img class="land-img" src="assets/${l.img}.webp" alt=""><h3>${l.naam}</h3><p class="klein">Koop eerst ${lidwoord(LANDEN[n].naam)}.</p></section>`;
    return `<section class="land te-koop"><img class="land-img" src="assets/${l.img}.webp" alt=""><h3>${l.naam}</h3><p class="klein">${l.wat}</p>${balk('munt1', st.munten, l.prijs, 'munten')}${balk('energie', goedVoorLand(), l.goed, 'goede antwoorden')}<button class="knop knop-oranje" id="land-koop" ${kanKopen() ? '' : 'disabled'}>Koop voor ${l.prijs} munten</button></section>`;
  };
  body.innerHTML = `<div class="landen">${LANDEN.map(kaart).join('')}${Array(LAND_MIST).fill('<section class="land in-mist"><h3>?</h3><p class="klein">Hier hangt nog dikke mist.</p></section>').join('')}</div>
    <p class="klein landen-tip">${n === LANDEN.length ? 'De hele vallei is van jou. ' : ''}Munten verdien je met bestellingen, klussen en voorraadkisten. Goede antwoorden tellen op elke plek van de boerderij.</p>`;
  body.querySelectorAll('[data-ga]').forEach(b => b.addEventListener('click', () => { sluitOefen(); gaNaarLand(+b.dataset.ga); }));
  const k = $('#land-koop'); if (k) k.addEventListener('click', koopLand);
}
$('#pil-munten').addEventListener('click', openKaart);
/* ======================================================================
   GEBOUWEN: repareren met hout en steen, daarna producten maken
   ====================================================================== */
const eersteHoofd = s => (s === 'brood' ? 'Het brood is' : s === 'kaas' ? 'De kaas is' : `De ${s} is`);
const gebKlaar = g => !!g.heel && g.p >= 0 && goedTotaal() >= g.v;
const kanRepareren = i => !st.geb[i].heel && st.hout >= GEBOUWEN[i].hout && st.steen >= GEBOUWEN[i].steen;
const gebNog = g => Math.min(PRODUCT_GOED, Math.max(0, g.v - goedTotaal()));
const gebImg = i => GEBOUWEN[i].k + (st.geb[i].heel ? '' : '_kapot');
function receptMist(rc) { // wat ontbreekt er nog? '' = alles is er
  if (rc.land && !st.velden[rc.land]) return `Koop eerst ${lidwoord(LANDEN[rc.land].naam)}.`;
  if (rc.op.some(([t, lv]) => telOpVeld(t, lv) < 1) || (rc.bij && telOpVeld(...rc.bij) < 1)) return 'Nog niet alles ligt op je land.';
  return rc.e && st.energie < rc.e ? 'Je hebt nog te weinig energie.' : '';
}
function tekenGebouwen() {
  const el = $('#gebouwen'); if (!el) return;
  el.innerHTML = GEBOUWEN.map((b, i) => {
    const g = st.geb[i], af = gebKlaar(g), rc = b.recepten[g.p];
    const tekst = !g.heel ? (kanRepareren(i) ? 'Repareer nu' : 'Kapot') : af ? 'Klaar' : rc ? `Nog ${gebNog(g)} goed` : 'Vrij';
    return `<button class="gebouw ${g.heel ? '' : 'kapot'} ${af || kanRepareren(i) ? 'roept' : ''}" data-geb="${i}"><img src="assets/${gebImg(i)}.webp" alt="">${rc ? `<img class="geb-product" src="assets/${rc.k}.webp" alt="">` : ''}<span class="plek-naam">${b.naam.replace('De ', '').replace(/^./, c => c.toUpperCase())}</span><span class="geb-stand">${tekst}</span></button>`;
  }).join('');
  el.querySelectorAll('[data-geb]').forEach(x => x.addEventListener('click', () => openGebouw(+x.dataset.geb)));
}
function openGebouw(i) {
  if (sessie) return;
  const b = GEBOUWEN[i], g = st.geb[i], rc = b.recepten[g.p], wens = bzLees(st.dp.w), wil = wens && wens.z && wens.z.g === i && wens.klaar ? wens : null;
  openOefen(b.naam); $('#oefen-status').innerHTML = '';
  const eis = (img, heb, nodig, tekst) => `<div class="land-eis ${heb >= nodig ? 'ok' : ''}"><img src="assets/${img}.webp" alt=""><div><span>${Math.min(heb, nodig)} van ${nodig} ${tekst}</span><div class="balk"><div class="balk-vul" style="width:${Math.min(100, heb / nodig * 100)}%"></div></div></div></div>`;
  let rechts;
  if (!g.heel) rechts = `<p>Dit gebouw is kapot door de mist. Met hout en steen maak je het weer heel.</p>${eis('hout', st.hout, b.hout, 'hout')}${eis('steen', st.steen, b.steen, 'steen')}
    <button class="knop knop-oranje" id="geb-maak" ${kanRepareren(i) ? '' : 'disabled'}>Repareer</button><p class="klein">Hout krijg je van boomstronken en steen van rotsen. Op nieuw land staan er genoeg.</p>`;
  else if (rc && gebKlaar(g)) rechts = `<img class="geb-groot" src="assets/${rc.k}.webp" alt=""><p><b>${eersteHoofd(rc.naam)} klaar.</b></p><button class="knop knop-oranje" id="geb-verkoop">Verkoop voor ${wil ? wil.loon : rc.prijs} munten</button>${wil ? `<p class="klein">${MV_DORP.HUIZEN[wil.b].naam} heeft dit besteld en betaalt extra.</p>` : ''}`;
  else if (rc) rechts = `<img class="geb-groot" src="assets/${rc.k}.webp" alt=""><p>${eersteHoofd(rc.naam)} klaar na ${PRODUCT_GOED} goede antwoorden.</p>${eis('energie', PRODUCT_GOED - gebNog(g), PRODUCT_GOED, 'goede antwoorden')}<button class="knop knop-groen" id="geb-oefen">Naar de klussen</button>`;
  else rechts = `<div class="recepten">${b.recepten.map((x, n) => {
    const mist = receptMist(x);
    const ding = (t, lv, blijft) => `<div class="order-item${telOpVeld(t, lv) ? ' heb' : ''}"><img src="assets/${t}${lv}.webp" alt=""><span>${blijft ? 'blijft' : `${Math.min(1, telOpVeld(t, lv))}/1`}</span></div>`;
    const namen = [...x.op, ...(x.bij ? [x.bij] : [])].map(([t, lv]) => KETENS[t].namen[lv - 1]).join(' en ');
    return `<section class="recept"><img class="geb-groot" src="assets/${x.k}.webp" alt=""><h3>${x.naam[0].toUpperCase() + x.naam.slice(1)}</h3>
      <div class="order-items">${x.op.map(([t, lv]) => ding(t, lv)).join('')}${x.bij ? ding(...x.bij, true) : ''}${x.e ? `<div class="order-item${st.energie >= x.e ? ' heb' : ''}"><img src="assets/energie.webp" alt=""><span>${x.e}</span></div>` : ''}</div>
      <p class="klein">Nodig: ${namen}${x.e ? ` en ${x.e} energie` : ''}.</p><p class="recept-prijs"><img src="assets/munt1.webp" alt="munten"> ${x.prijs}</p>
      <button class="knop knop-oranje knop-klein" data-rec="${n}" ${mist ? 'disabled' : ''}>${b.doe} ${x.naam}</button>${mist ? `<p class="klein">${mist}</p>` : ''}</section>`;
  }).join('')}</div>`;
  body.innerHTML = `<div class="gebouw-scherm"><img class="geb-foto" src="assets/${gebImg(i)}.webp" alt="${b.naam}${g.heel ? '' : ', kapot'}"><div class="geb-rechts">${rechts}</div></div>`;
  const op = (id, fn) => { const x = $(id); if (x) x.addEventListener('click', fn); };
  op('#geb-maak', () => {
    if (!kanRepareren(i)) return;
    st.hout -= b.hout; st.steen -= b.steen; g.heel = 1; g.p = -1; tekenVoorraad(); bewaarNu(); geluid.kist();
    openGebouw(i); $('.geb-foto').classList.add('geb-nieuw');
  });
  op('#geb-verkoop', () => {
    if (!gebKlaar(g)) return; const loon = wil ? wil.loon : rc.prijs;
    st.munten += loon; g.p = -1; g.v = 0; if (wil) { bzNieuw(st.dp.w); tekenOrders(); } tekenVoorraad(); bewaarNu(); geluid.munt(); bonk('#v-munten');
    sluitOefen(); lisa(`Verkocht! Je krijgt ${loon} munten voor ${rc.een}. ${b.naam} is klaar voor iets nieuws.`);
  });
  op('#geb-oefen', () => { sluitOefen(); $('.klus-kaart').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  body.querySelectorAll('[data-rec]').forEach(x => x.addEventListener('click', () => {
    const n = +x.dataset.rec, y = b.recepten[n]; if (g.p >= 0 || receptMist(y)) return;
    y.op.forEach(([t, lv]) => haalVanVeld(t, lv, 1)); st.energie -= y.e || 0;
    g.p = n; g.v = goedTotaal() + PRODUCT_GOED; tekenAlles(); bewaarNu(); geluid.plop(); openGebouw(i);
  }));
}
/* ======================================================================
   DE BOOMHUT: vijf delen bouwen, daarna versieren
   ====================================================================== */
const heeftBit = (getal, i) => !!(getal & (1 << i));
function kanBouwen() { const d = BOOMHUT.delen[st.bh.n]; return !!d && (st.bh.beurt > 0 || (st.munten >= d.munten && st.hout >= d.hout)); }
const bhOver = b => BOOMHUT.delen.length - b.n + BOOMHUT.spullen.filter((_, i) => !heeftBit(b.heb, i)).length; // wat er nog te bouwen valt
/* Elke dag na de eerste klus: één gratis bouwbeurt. Niet gebruikt? Dan blijft hij staan. */
function geefBouwbeurt() {
  const kb = st.klussen, b = st.bh;
  if (!kb || kb.dag !== vandaag() || !kb.klaar.length || b.dag === dagNr() || bhOver(b) <= b.beurt) return false;
  b.beurt++; b.dag = dagNr(); return true;
}
function bouwPlanning(b) { // [dagnummer, wat] voor alles wat er nog te bouwen is, één per dag
  const nu = dagNr(), vrij = b.beurt + (b.dag === nu ? 0 : 1);
  return Array.from({ length: bhOver(b) }, (_, j) => [j < vrij ? nu : nu + j - vrij + 1, j < BOOMHUT.delen.length - b.n ? BOOMHUT.delen[b.n + j].naam : 'spullen, zelf kiezen']);
}
const eisBalk = (img, heb, nodig, tekst) => `<div class="land-eis ${heb >= nodig ? 'ok' : ''}"><img src="assets/${img}.webp" alt=""><div><span>${Math.min(heb, nodig)} van ${nodig} ${tekst}</span><div class="balk"><div class="balk-vul" style="width:${Math.min(100, heb / nodig * 100)}%"></div></div></div></div>`;
function boomhutTekening(nieuw = '') {
  const b = st.bh;
  const zie = k => { const d = BOOMHUT.delen.findIndex(x => x.k === k); if (d >= 0) return d < b.n; const s = BOOMHUT.spullen.findIndex(x => x.k === k); return s < 0 || heeftBit(b.aan, s); };
  return `<div class="bh-plaat">${BOOMHUT.lagen.filter(zie).map(k => {
    const [l, t, w] = BOOMHUT.plek[k], kl = k === 'dak' || k === 'vlag' ? '_' + BOOMHUT.kleuren[b[k]] : '';
    return `<img class="bh-laag${k === nieuw ? ' bh-nieuw' : ''}" data-laag="${k}" src="assets/bh_${k}${kl}.webp" alt="" draggable="false" style="left:${l}%;top:${t}%;width:${w}%">`;
  }).join('')}</div>`;
}
function tekenBoomhut() {
  const el = $('#boomhut'); if (!el) return;
  const d = BOOMHUT.delen[st.bh.n], n = BOOMHUT.delen.length;
  const tekst = st.bh.beurt ? (d ? `Bouwbeurt: bouw ${d.naam}` : 'Bouwbeurt: kies iets uit') : !d ? 'Versier je boomhut' : kanBouwen() ? `Bouw ${d.naam}` : st.bh.n ? `${st.bh.n} van ${n} delen klaar` : 'Deze boom wacht op een hut';
  el.classList.toggle('roept', kanBouwen() || st.bh.beurt > 0);
  el.innerHTML = `${boomhutTekening()}<span class="bh-tekst"><span class="plek-naam">De boomhut</span><span class="geb-stand">${tekst}</span></span>`;
}
function openBoomhut(nieuw = '') {
  if (sessie) return;
  const b = st.bh, d = BOOMHUT.delen[b.n];
  openOefen('De boomhut'); $('#oefen-status').innerHTML = `<span class="klein boek-teller">Je hebt ${st.munten} munten</span>`;
  const verf = (wat, naam) => `<div class="bh-verf"><span>${naam}</span><div>${BOOMHUT.kleuren.map((k, i) => `<button class="bh-kleur bh-${k}" data-verf="${wat}" data-kl="${i}" aria-label="${naam} ${k}" aria-pressed="${b[wat] === i}"></button>`).join('')}</div></div>`;
  const gratis = `<p class="bh-beurt">Je hebt ${b.beurt === 1 ? 'een bouwbeurt' : b.beurt + ' bouwbeurten'}. ${d ? 'Dit deel' : 'Kies iets uit, het'} is gratis.</p>`;
  const morgen = b.dag === dagNr() ? 'Morgen krijg je na je eerste klus weer een bouwbeurt. ' : 'Na je eerste klus van vandaag krijg je een gratis bouwbeurt. ';
  let rechts;
  if (d) rechts = `<h3>Bouw ${d.naam}</h3><p class="klein bh-stap">Deel ${b.n + 1} van ${BOOMHUT.delen.length}</p>${b.beurt ? gratis : eisBalk('munt1', st.munten, d.munten, 'munten') + eisBalk('hout', st.hout, d.hout, 'hout')}
    <button class="knop knop-oranje" id="bh-bouw" ${kanBouwen() ? '' : 'disabled'}>Bouw</button>${b.beurt ? '' : `<p class="klein">${morgen}Munten verdien je met bestellingen en klussen. Hout krijg je van boomstronken.</p>`}`;
  else rechts = `<h3>Kies spullen</h3>${b.beurt ? gratis : bhOver(b) ? `<p class="klein bh-stap">${morgen}</p>` : ''}<div class="bh-spullen">${BOOMHUT.spullen.map((x, i) => {
    const heb = heeftBit(b.heb, i), aan = heeftBit(b.aan, i);
    return `<button class="bh-ding ${heb ? 'heb' : ''} ${aan ? 'aan' : ''}" data-ding="${i}" ${heb || b.beurt || st.munten >= x.munten ? '' : 'disabled'} ${heb ? `aria-pressed="${aan}"` : ''}><img src="assets/bh_${x.k}.webp" alt=""><b>${x.naam}</b>${heb ? `<span>${aan ? 'Haal weg' : 'Zet neer'}</span>` : b.beurt ? '<span class="bh-prijs">Gratis</span>' : `<span class="bh-prijs"><img src="assets/munt1.webp" alt="munten">${x.munten}</span>`}</button>`;
  }).join('')}</div>`;
  const kleur = `${b.n > 2 ? verf('dak', 'Dak') : ''}${b.n > 4 ? verf('vlag', 'Vlag') : ''}`;
  body.innerHTML = `<div class="bh-scherm"><div class="bh-links">${boomhutTekening(nieuw)}</div><div class="bh-rechts">${rechts}${kleur ? `<div class="bh-verven">${kleur}</div>` : ''}<button class="gi-ingang" id="bh-gitaar"><img src="assets/bh_gitaar.webp" alt=""><span><b>De gitaarhoek</b>Speel op je eigen gitaar</span></button></div></div>`;
  $('#bh-gitaar').addEventListener('click', openGitaar);
  const klaar = n => { tekenVoorraad(); bewaarNu(); openBoomhut(n); };
  const k = $('#bh-bouw'); if (k) k.addEventListener('click', () => {
    if (!kanBouwen()) return;
    if (b.beurt) b.beurt--; else { st.munten -= d.munten; st.hout -= d.hout; }
    b.n++; geluid.kist(); klaar(d.k);
  });
  body.querySelectorAll('[data-verf]').forEach(x => x.addEventListener('click', () => { b[x.dataset.verf] = +x.dataset.kl; geluid.plop(); klaar(x.dataset.verf); }));
  body.querySelectorAll('[data-ding]').forEach(x => x.addEventListener('click', () => {
    const i = +x.dataset.ding, y = BOOMHUT.spullen[i];
    if (!heeftBit(b.heb, i)) { if (b.beurt) b.beurt--; else { if (st.munten < y.munten) return; st.munten -= y.munten; } b.heb |= 1 << i; b.aan |= 1 << i; geluid.munt(); }
    else { b.aan ^= 1 << i; geluid.plop(); }
    klaar(heeftBit(b.aan, i) ? y.k : '');
  }));
  body.querySelectorAll('.bh-links [data-laag]').forEach(x => { if (BOOMHUT.spullen.some(y => y.k === x.dataset.laag)) { x.classList.add('bh-tik'); x.addEventListener('click', () => {
    x.classList.remove('bh-nieuw', 'bh-zwaai'); void x.offsetWidth; x.classList.add('bh-zwaai');
    if (x.dataset.laag === 'gitaar') openGitaar();
    else if (x.dataset.laag === 'vogelhuis') [0, .16, .32].forEach(w => toon(2100, .09, 'sine', .1, 1.4, w));
    else geluid.plop();
  }); } });
}
let gitaarMist = []; // mist die tijdens het gitaarspelen optrok, te zien zodra het scherm dicht is
function openGitaar() {
  if (sessie) return;
  $('#oefen-status').innerHTML = '';
  MV_GITAAR.open({ body, openOefen, audio, audioNieuw: () => { stopBand(); const oud = ac; ac = null; if (oud) oud.close().catch(() => {}); return audio(); }, gi: () => st.gi, bewaar: bewaarNu, dag: dagNr, open: () => !oefen.hidden && !!body.querySelector('.gi-scherm'), terug: () => openBoomhut(),
    goed: n => { gitaarMist = gitaarMist.concat(groei(n)); tekenAlles(); }, munten: n => { st.munten += n; tekenVoorraad(); geluid.munt(); }, toonMunten: () => { $('#oefen-status').innerHTML = `<span class="klein boek-teller">Je hebt ${st.munten} munten</span>`; } });
}
$('#boomhut').addEventListener('click', () => openBoomhut());
$('#bouw-regel').addEventListener('click', () => (bhOver(st.bh) ? openBoomhut() : openVijver()));

/* ======================================================================
   DE VIJVER: uitgraven, schatten vinden en vissen vangen
   ====================================================================== */
const vjStukken = v => VIJVER.schat.filter((_, i) => heeftBit(v.mask, i)).length;
const vjVol = () => vjStukken(st.vj) >= VIJVER.schat.length;
const vjVerdiend = () => Math.max(0, Math.floor((goedTotaal() - st.vj.basis) / VIJVER.per)) + st.vj.extra;
const scheppen = () => Math.max(0, vjVerdiend() - vjStukken(st.vj));
const wormen = () => Math.max(0, vjVerdiend() - st.vj.worp);
const kanVissen = () => vjStukken(st.vj) >= VIJVER.vissenVanaf && wormen() > 0;
let hengel = '', hengelNr = 0; // '' = geen hengel uit, 'wacht' = dobber drijft, 'beet' = nu ophalen
function geefVijverbeurt() {
  const kb = st.klussen, v = st.vj;
  if (!kb || kb.dag !== vandaag() || !kb.klaar.length || v.dag === dagNr()) return false;
  v.extra++; v.dag = dagNr(); return true;
}
function vijverTekening(groot) {
  const v = st.vj, open = VIJVER.schat.map((_, i) => i).filter(i => heeftBit(v.mask, i)), vol = vjVol();
  const vakjes = VIJVER.schat.map((_, i) => {
    const k = i % 5, r = Math.floor(i / 5), weg = heeftBit(v.mask, i);
    const stijl = `background-position:${k * 25}% ${r * 100 / 3}%`;
    return groot ? `<button class="vj-vak ${weg ? 'weg' : ''}" data-vak="${i}" style="${stijl}" aria-label="${weg ? 'water' : 'zand'} ${i + 1}"></button>` : `<i class="vj-vak ${weg ? 'weg' : ''}" style="${stijl}"></i>`;
  }).join('');
  const diep = open.filter(i => ![0, 4, 15, 19].includes(i)), zwem = diep.length ? VIJVER.vissen.map((x, i) => {
    if (!v.vis[i][0]) return '';
    const p = diep[(i * 7 + 2) % diep.length];
    return `<img class="vj-zwem" src="assets/vis_${x.k}.webp" alt="" style="left:${(p % 5) * 20 + 3}%;top:${Math.floor(p / 5) * 25 + 5}%;animation-delay:-${i * 1.3}s">`;
  }).join('') : '';
  const dieren = vol ? '<img class="vj-dier vj-lelie" src="assets/vj_lelie.webp" alt=""><img class="vj-dier vj-eend" src="assets/vj_eend.webp" alt=""><img class="vj-dier vj-kikker" src="assets/vj_kikker.webp" alt="">' : '';
  return `<div class="vj-plaat"><img class="vj-water" src="assets/vj_vijver.webp" alt=""><div class="vj-rooster">${vakjes}</div><div class="vj-diep">${zwem}</div>${dieren}</div>`;
}
function tekenVijver() {
  const el = $('#vijver'); if (!el) return;
  const s = scheppen(), w = wormen(), n = vjStukken(st.vj), tel = (a, een, meer) => `${a} ${a === 1 ? een : meer}`;
  const tekst = !vjVol() && s ? `Je hebt ${tel(s, 'schep', 'scheppen')}` : kanVissen() ? `Je hebt ${tel(w, 'worm', 'wormen')}` : vjVol() ? 'De vijver is af' : `${n} van ${VIJVER.schat.length} gegraven`;
  el.classList.toggle('roept', (!vjVol() && s > 0) || kanVissen());
  el.innerHTML = `${vijverTekening()}<span class="bh-tekst"><span class="plek-naam">De vijver</span><span class="geb-stand">${tekst}</span></span>`;
}
function openVijver(bericht = '', kaart = '') {
  if (sessie) return;
  hengel = ''; hengelNr++;
  const v = st.vj, s = scheppen(), w = wormen(), n = vjStukken(v), vol = vjVol(), nog = VIJVER.per - ((((goedTotaal() - v.basis) % VIJVER.per) + VIJVER.per) % VIJVER.per);
  openOefen('De vijver'); $('#oefen-status').innerHTML = `<span class="klein boek-teller">Je hebt ${st.munten} munten</span>`;
  const mag = n >= VIJVER.vissenVanaf;
  const uitleg = bericht || (!vol && s ? 'Tik op het zand om te graven.' : mag && w ? 'Gooi je hengel uit en wacht tot de dobber onder gaat.' : `Nog ${nog} goede antwoorden, dan krijg je ${vol ? 'een worm' : 'een schep en een worm'}.`);
  const vondst = VIJVER.schat.map(([k], i) => (VIJVER.vondst[k] && heeftBit(v.mask, i) ? `<img src="assets/vj_${k}.webp" alt="${k}" title="${VIJVER.vondst[k]}">` : '')).join('');
  body.innerHTML = `<div class="vj-scherm"><div class="vj-links">${vijverTekening(true)}${kaart}</div>
    <p class="vj-bericht" id="vj-bericht" aria-live="polite">${uitleg}</p>
    <div class="vj-rij">${vol ? '' : `<span class="vj-teller"><img src="assets/vj_schep.webp" alt="scheppen"><b>${s}</b></span>`}<span class="vj-teller"><img src="assets/vj_worm.webp" alt="wormen"><b>${w}</b></span>
      <button class="knop knop-oranje" id="vj-gooi" ${mag && w ? '' : 'disabled'}>Gooi je hengel uit</button>${(vol || !s) && !(mag && w) ? '<button class="knop knop-groen" id="vj-oefen">Naar de klussen</button>' : ''}</div>
    ${mag ? '' : `<p class="klein vj-tip">Nog ${VIJVER.vissenVanaf - n} ${VIJVER.vissenVanaf - n === 1 ? 'stuk' : 'stukken'} graven, dan kun je vissen.</p>`}
    <h3>Vissenboek</h3><div class="vj-boek">${VIJVER.vissen.map((x, i) => { const [a, cm] = v.vis[i]; return `<div class="vj-soort ${a ? '' : 'dicht'}"><img src="assets/vis_${x.k}.webp" alt=""><b>${a ? x.naam[0].toUpperCase() + x.naam.slice(1) : '?'}</b><span>${a ? `${a} keer, grootste ${cm} cm` : 'Nog niet gevangen'}</span></div>`; }).join('')}</div>
    ${vondst ? `<h3>Gevonden in het zand</h3><div class="vj-vondsten">${vondst}</div>` : ''}</div>`;
  const plaat = $('.vj-links .vj-plaat'), knop = $('#vj-gooi');
  knop.addEventListener('click', () => (hengel ? haalOp() : gooiHengel()));
  plaat.addEventListener('click', e => {
    if (hengel) return haalOp();
    const x = e.target.closest('[data-vak]'); if (!x) return;
    const i = +x.dataset.vak;
    if (heeftBit(v.mask, i)) { if (kanVissen()) gooiHengel(i); return; }
    if (scheppen() > 0) graaf(i); else zegVijver(`Je scheppen zijn op. Nog ${nog} goede antwoorden, dan krijg je er weer een.`);
  });
  const o = $('#vj-oefen'); if (o) o.addEventListener('click', () => { sluitOefen(); $('.klus-kaart').scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  const z = $('#vj-terug'); if (z) { z.addEventListener('click', () => openVijver()); z.focus(); }
}
function zegVijver(t) { const b = $('#vj-bericht'); if (b) b.textContent = t; }
function graaf(i) {
  if (heeftBit(st.vj.mask, i) || scheppen() < 1) return;
  const [k, a] = VIJVER.schat[i]; let t;
  st.vj.mask |= 1 << i;
  if (VIJVER.vondst[k]) { t = VIJVER.vondst[k]; st.munten += a || 0; } else { st[k] += a; t = `Je vindt ${a} ${k}.`; }
  const n = vjStukken(st.vj);
  if (n === VIJVER.vissenVanaf) t += ' Er is nu genoeg water om te vissen.';
  if (vjVol()) t += ' De vijver is af. Er komen meteen eenden en een kikker wonen.';
  tekenVoorraad(); bewaarNu(); toon(140, .14, 'triangle', .2, .6); if (vjVol() || VIJVER.vondst[k]) geluid.kist(); else geluid.plop();
  openVijver(t); const vak = $(`[data-vak="${i}"]`); if (vak) vak.classList.add('net');
}
function gooiHengel(i = -1) {
  if (hengel || !kanVissen()) return;
  const open = VIJVER.schat.map((_, j) => j).filter(j => heeftBit(st.vj.mask, j)), p = i >= 0 ? i : kies(open), nr = ++hengelNr;
  const d = document.createElement('img'); d.className = 'vj-dobber'; d.src = 'assets/vj_dobber.webp'; d.alt = 'dobber'; d.draggable = false;
  d.style.left = `${(p % 5) * 20 + 10}%`; d.style.top = `${Math.floor(p / 5) * 25 + 12.5}%`; $('.vj-links .vj-diep').appendChild(d);
  const oud = $('.vj-vangst'); if (oud) oud.remove();
  hengel = 'wacht'; $('#vj-gooi').textContent = 'Haal op'; zegVijver('Stil zijn. Wacht tot de dobber onder gaat.'); geluid.plop();
  const nog = () => nr === hengelNr && !oefen.hidden && d.isConnected;
  setTimeout(() => {
    if (!nog()) return;
    hengel = 'beet'; d.classList.add('beet'); zegVijver('Beet. Haal nu op.'); toon(520, .1, 'sine', .22, .5); toon(420, .14, 'sine', .22, .5, .14);
    setTimeout(() => { if (nog() && hengel === 'beet') openVijver('De vis is weg. Je worm heb je nog, dus probeer het nog een keer.'); }, 3500);
  }, 1500 + Math.random() * 3500);
}
function haalOp() {
  if (hengel === 'wacht') { zegVijver('Nog even wachten. De dobber moet eerst onder gaan.'); return; }
  if (hengel !== 'beet') return;
  let g = Math.random() * VIJVER.vissen.reduce((a, x) => a + x.kans, 0), i = 0;
  while (i < VIJVER.vissen.length - 1 && (g -= VIJVER.vissen[i].kans) >= 0) i++;
  const x = VIJVER.vissen[i], v = st.vj.vis[i], cm = Math.round(x.cm[0] + (x.cm[1] - x.cm[0]) * Math.pow(Math.random(), 1.5));
  const nieuw = !v[0], record = !nieuw && cm > v[1], m = x.munten + (nieuw ? 5 : 0);
  st.vj.worp++; v[0]++; v[1] = Math.max(v[1], cm); st.munten += m; tekenVoorraad(); bewaarNu(); geluid.goed(); if (nieuw || record) geluid.kist();
  openVijver('Goed gedaan. De vis zwemt straks weer in je vijver.', `<div class="vj-vangst"><img src="assets/vis_${x.k}.webp" alt=""><b>Een ${x.naam} van ${cm} cm</b><span>${nieuw ? 'Nieuw in je vissenboek. ' : record ? 'Je nieuwe record. ' : ''}Je krijgt ${m} munten.</span><button class="knop knop-groen knop-klein" id="vj-terug">Zet hem terug</button></div>`);
}
$('#vijver').addEventListener('click', () => openVijver());
/* ---------- de rivier (rivier.js): topografie en vissen ---------- */
/* het dorp staat in dorp.js */
MV_DORP.zet({ body, openOefen, geluid, eis: eisBalk, spreek: t => spreek(t), voorlees: () => st.lh.voorlees && stemKan(), dp: () => st.dp, goed: () => goedTotaal(), dag: dagNr, bezig: () => !!sessie, voorraad: () => ({ munten: st.munten, hout: st.hout, steen: st.steen }),
  // juwelier Saar: slijpen telt mee als goed antwoord bij meetkunde, maar verandert het niveau niet (het is maar één soort opgave)
  stenen: lv => telOpVeld('juweel', lv), pakSteen: lv => haalVanVeld('juweel', lv, 1), niv: () => ondState('meetkunde').niv, wacht: () => { if (!missieEerst()) return false; toonMissie('de slijptafel'); return true; },
  startSessie: () => { audio(); sessie = { soort: 'tocht', wacht: true }; }, klaarSessie: () => { telTijd(); sessie = null; laatsteActie = 0; },
  tel: goed => { const o = ondState('meetkunde'); o.laatst = dagNr(); o.tot = (o.tot || 0) + 1; if (goed) { o.goed = (o.goed || 0) + 1; st.energie++; } },
  munten: () => { $('#oefen-status').innerHTML = `<span class="klein boek-teller">Je hebt ${st.munten} munten</span>`; }, betaal: (m, h, s) => { st.munten -= m; st.hout -= h; st.steen -= s; }, bewaar: () => { tekenVoorraad(); tekenOrders(); bewaarNu(); } });
function tekenDorp() { const el = $('#dorp'), k = MV_DORP.kaartje(st.dp); el.classList.toggle('roept', k.roept); el.innerHTML = k.html; }
$('#dorp').addEventListener('click', () => MV_DORP.open());
function tekenRivier() { const el = $('#rivier'), wacht = missieEerst() > 0, k = MV_RIVIER.kaartje(st.rv, SID, wacht); el.classList.toggle('roept', k.roept && !wacht); el.innerHTML = k.html; }
$('#rivier').addEventListener('click', () => {
  if (sessie) return; audio(); if (missieEerst()) return toonMissie('De rivier');
  MV_RIVIER.open({ body, openOefen, geluid, letterbord: letterBordHTML, spreek: t => spreek(t), voorlees: () => st.lh.voorlees && stemKan(), rv: () => st.rv, speler: () => SID, bewaar: bewaarNu, open: () => !oefen.hidden && !!body.querySelector('.rv'),
    dag: dagNr, startSessie: () => { sessie = { soort: 'tocht', wacht: true }; }, sluit: () => sluitOefen(), munten: n => { st.munten += n; tekenVoorraad(); geluid.munt(); bewaarNu(); }, energie: n => { st.energie += n; tekenVoorraad(); bonk('#pil-energie'); bewaarNu(); } });
});

/* ======================================================================
   HET SCHUURFEEST: schuur opknappen, gasten laten dansen, zelf een deuntje maken
   ====================================================================== */
const sfOpen = () => st.sf.n >= SCHUUR.delen.length;
const kanSchuur = () => { const d = SCHUUR.delen[st.sf.n]; return !!d && st.munten >= d.munten && st.steen >= d.steen; };
const gasten = () => (sfOpen() ? Math.min(SCHUUR.gasten.length, 1 + Math.max(0, Math.floor((goedTotaal() - st.sf.basis) / SCHUUR.perGast))) : 0);
const totGast = () => SCHUUR.perGast - (Math.max(0, goedTotaal() - st.sf.basis) % SCHUUR.perGast);
let band = null, sfDeel = 0, sfWeg = null; // band = de muziek die nu speelt, sfDeel = welke helft je ziet, sfWeg = leeggemaakt liedje
const klankWeg = {}; // gitaarsnaren, één keer berekend
/* echte opnames van de instrumenten; tot ze geladen zijn (of als dat niet lukt) klinkt de nagemaakte toon hieronder */
const OPNAME = {}, OPNAME_VOL = [.7, .55, .55, .3];
function laadKlanken() {
  const a = audio(); if (!a) return;
  SCHUUR.klanken.forEach(([k], j) => SCHUUR.noten.forEach((f, i) => {
    const sl = j + '_' + f; if (sl in OPNAME) return; OPNAME[sl] = null;
    fetch(`assets/klank_${k}${i + 1}.mp3`).then(x => { if (!x.ok) throw new Error(x.status); return x.arrayBuffer(); }).then(b => new Promise((ja, nee) => a.decodeAudioData(b, ja, nee))).then(b => {
      const d = b.getChannelData(0); let s = 0; while (s < d.length && Math.abs(d[s]) < .02) s++; // stilte vooraan overslaan, dan blijft het in de maat
      OPNAME[sl] = { b, s: Math.max(0, s / b.sampleRate - .003) };
    }).catch(() => { delete OPNAME[sl]; });
  }));
}
function speelNoot(klank, f, t, a) {
  const op = OPNAME[klank + '_' + f];
  if (op) { const s = a.createBufferSource(), g = a.createGain(); s.buffer = op.b; g.gain.value = OPNAME_VOL[klank]; s.connect(g).connect(a.destination); s.start(t, op.s); return; }
  const uit = (bron, vol, op, duur, naar) => { const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + op); g.gain.exponentialRampToValueAtTime(.001, t + duur); bron.connect(g).connect(naar || a.destination); bron.start(t); bron.stop(t + duur + .02); };
  const osc = (type, fr) => { const o = a.createOscillator(); o.type = type; o.frequency.value = fr; return o; };
  if (klank === 0) { uit(osc('sine', f), .22, .004, .55); uit(osc('sine', f * 4), .06, .002, .14); }
  else if (klank === 1) { // getokkelde snaar
    const lang = Math.floor(a.sampleRate * 1.1), fr = f / 2;
    if (!klankWeg[f]) {
      const b = a.createBuffer(1, lang, a.sampleRate), d = b.getChannelData(0), p = Math.round(a.sampleRate / fr);
      for (let i = 0; i < p; i++) d[i] = Math.random() * 2 - 1;
      for (let i = p; i < lang; i++) d[i] = .497 * (d[i - p] + d[i - p + 1]);
      klankWeg[f] = b;
    }
    const s = a.createBufferSource(); s.buffer = klankWeg[f]; uit(s, .3, .003, 1);
  } else if (klank === 2) { uit(osc('triangle', f / 2), .22, .005, .9); uit(osc('sine', f), .09, .004, .5); uit(osc('sine', f * 1.5), .025, .004, .25); }
  else { const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = f * 2.2; l.connect(a.destination); uit(osc('sawtooth', f / 2), .11, .03, .34, l); uit(osc('sawtooth', f / 2 * 1.004), .08, .04, .34, l); }
}
function speelSlag(s, t, a) {
  if (s & 1) { const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(48, t + .14); g.gain.setValueAtTime(.4, t); g.gain.exponentialRampToValueAtTime(.001, t + .2); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .22); }
  if (s & 2) {
    if (!klankWeg.ruis) { const b = a.createBuffer(1, Math.floor(a.sampleRate * .12), a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; klankWeg.ruis = b; }
    const n = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); n.buffer = klankWeg.ruis; l.type = 'bandpass'; l.frequency.value = 1500; g.gain.setValueAtTime(.35, t); g.gain.exponentialRampToValueAtTime(.001, t + .11); n.connect(l).connect(g).connect(a.destination); n.start(t);
  }
}
const tik16 = i => { const w = parseInt(st.sf.lied[st.sf.nr][i], 36); return [w % 7, Math.floor(w / 7)]; };
function stopBand() {
  if (!band) return; clearInterval(band.klok); band = null;
  body.querySelectorAll('.sf-nu').forEach(x => x.classList.remove('sf-nu'));
  const p = $('.sf-groot'); if (p) p.classList.remove('danst', 'heen');
  const k = $('#sf-speel'); if (k) k.textContent = 'Start het feest';
}
function startBand() {
  const a = audio(); if (!a) return; stopBand();
  if (st.sf.lied[st.sf.nr] === LIED_LEEG) { zegSchuur('Dit liedje is nog leeg. Tik eerst op een paar vakjes.'); return; }
  const mijn = band = { tik: 0, t: a.currentTime + .08 }, plaat = $('.sf-groot');
  plaat.classList.add('danst'); $('#sf-speel').textContent = 'Stop'; zegSchuur('Luister maar. Je kunt ondertussen noten veranderen.');
  mijn.klok = setInterval(() => {
    if (band !== mijn) { clearInterval(mijn.klok); return; }
    if (oefen.hidden || !plaat.isConnected || document.hidden) { stopBand(); return; }
    if (mijn.t < a.currentTime - .3) mijn.t = a.currentTime + .05; // even gehaperd: gewoon weer oppakken
    while (mijn.t < a.currentTime + .15) {
      // een lege helft slaan we over
      const lied = st.sf.lied[st.sf.nr], leeg = h => lied.slice(h * 8, h * 8 + 8) === '00000000';
      if (mijn.tik % 8 === 0 && leeg(mijn.tik / 8) && !leeg(1 - mijn.tik / 8)) mijn.tik = 8 - mijn.tik;
      const i = mijn.tik, [n, s] = tik16(i);
      if (n) speelNoot(st.sf.klank, SCHUUR.noten[n - 1], mijn.t, a);
      if (s) speelSlag(s, mijn.t, a);
      setTimeout(() => { if (band === mijn) toonTik(i, plaat); }, Math.max(0, (mijn.t - a.currentTime) * 1000));
      mijn.t += SCHUUR.tempo[st.sf.tempo][1]; mijn.tik = (i + 1) % 16;
    }
  }, 40);
}
function toonTik(i, plaat) {
  if (i % 2 === 0) plaat.classList.toggle('heen', i % 4 === 0);
  body.querySelectorAll('.sf-nu').forEach(x => x.classList.remove('sf-nu'));
  body.querySelectorAll(`[data-tik="${i}"]`).forEach(x => x.classList.add('sf-nu'));
  const d = $(`[data-deel="${Math.floor(i / 8)}"]`); if (d) d.classList.add('sf-nu');
}
function schuurTekening(groot, nieuw = '') {
  const f = st.sf, zie = i => heeftBit(f.heb, i);
  const heel = SCHUUR.delen.slice(0, f.n).map(d => `<img class="sf-deel sf-${d.k} ${d.k === nieuw ? 'sf-nieuw' : ''}" src="assets/sf_heel.webp" alt="">`).join('');
  const los = (k, l, b, w) => `<img class="sf-los ${k === nieuw ? 'sf-nieuw' : ''}" src="assets/sf_${k}.webp" alt="" style="left:${l}%;top:${b}%;width:${w}%">`;
  const op = [zie(1) ? los('lampjes', 14, 11, 24) + los('lampjes', 38, 11, 24) + los('lampjes', 62, 11, 24) : '', zie(0) ? los('slinger', 23, 31, 27) + los('slinger', 50, 31, 27) : '', zie(2) ? '<i class="sf-licht"></i>' + los('disco', 45, 1, 10) : ''].join('');
  const wie = SCHUUR.gasten.slice(0, gasten()).map(([k, naam, x, y], i) => `<${groot ? `button data-gast="${i}" aria-label="${naam}"` : 'span'} class="sf-gast" style="left:${x}%;bottom:${y}%;z-index:${y > 10 ? 2 : 3};--d:${i % 2 ? 1 : -1}"><img src="assets/sf_${k}.webp" alt="" draggable="false"></${groot ? 'button' : 'span'}>`).join('');
  return `<div class="sf-plaat ${groot ? 'sf-groot' : ''}"><img class="sf-deel" src="assets/sf_kapot.webp" alt="">${heel}${op}${wie}</div>`;
}
function tekenSchuur() {
  const el = $('#schuur'); if (!el) return;
  const d = SCHUUR.delen[st.sf.n], g = gasten(), alle = SCHUUR.gasten.length;
  const tekst = d ? (kanSchuur() ? `Maak ${d.naam}` : st.sf.n ? `${st.sf.n} van ${SCHUUR.delen.length} delen klaar` : 'Deze schuur is oud en kapot') : g < alle ? `${g} van ${alle} gasten` : 'Alle gasten zijn er';
  el.classList.toggle('roept', kanSchuur());
  el.innerHTML = `${schuurTekening()}<span class="bh-tekst"><span class="plek-naam">${d ? 'De oude schuur' : 'Het schuurfeest'}</span><span class="geb-stand">${tekst}</span></span>`;
}
function zegSchuur(t) { const b = $('#sf-bericht'); if (b) b.textContent = t; }
function openSchuur(nieuw = '', bericht = '') {
  if (sessie) return;
  stopBand(); if (sfOpen()) laadKlanken();
  const f = st.sf, d = SCHUUR.delen[f.n];
  openOefen(d ? 'De oude schuur' : 'Het schuurfeest'); $('#oefen-status').innerHTML = `<span class="klein boek-teller">Je hebt ${st.munten} munten</span>`;
  if (d) {
    body.innerHTML = `<div class="sf-scherm">${schuurTekening(true, nieuw)}<div class="sf-bouw bh-rechts"><h3>Maak ${d.naam}</h3><p class="klein bh-stap">Deel ${f.n + 1} van ${SCHUUR.delen.length}. Is de schuur klaar, dan begint het feest.</p>${eisBalk('munt1', st.munten, d.munten, 'munten')}${eisBalk('steen', st.steen, d.steen, 'steen')}
      <button class="knop knop-oranje" id="sf-bouw" ${kanSchuur() ? '' : 'disabled'}>Maak</button><p class="klein">Munten verdien je met bestellingen en klussen. Steen krijg je van rotsen.</p></div></div>`;
    $('#sf-bouw').addEventListener('click', () => {
      if (!kanSchuur()) return;
      st.munten -= d.munten; st.steen -= d.steen; f.n++; if (sfOpen()) f.basis = goedTotaal();
      tekenVoorraad(); bewaarNu(); geluid.kist(); openSchuur(d.k, 'De schuur is klaar. De eerste gast is er al. Start het feest.');
    });
    return;
  }
  const g = gasten(), uitleg = bericht || (g < SCHUUR.gasten.length ? `Nog ${totGast()} goede antwoorden, dan komt er een nieuwe gast.` : 'Alle gasten zijn er. Start het feest.');
  body.innerHTML = `<div class="sf-scherm"><div class="sf-boven">${schuurTekening(true, nieuw)}
      <div class="sf-rij"><button class="knop knop-oranje" id="sf-speel">Start het feest</button><p id="sf-bericht" aria-live="polite">${uitleg}</p></div></div>
    <h3>Maak je eigen liedje</h3>
    <p class="klein sf-uitleg">Tik op de vakjes. Boven zijn de hoge noten. De witte rondjes zijn de trom, de witte blokjes zijn de klap.</p>
    <div class="sf-keus" id="sf-lied"></div>
    <div class="sf-keus sf-klanken" id="sf-klank"></div>
    <div class="sf-koop" id="sf-koop" aria-live="polite" hidden></div>
    <div class="sf-rooster" id="sf-rooster"></div>
    <div class="sf-keus" id="sf-onder"></div>
    <h3>Versier de schuur</h3><div class="bh-spullen">${SCHUUR.spullen.map((x, i) => { const heb = heeftBit(f.heb, i); return `<button class="bh-ding ${heb ? 'heb aan' : ''}" data-koop="${i}" ${!heb && st.munten >= x.munten ? '' : 'disabled'}><img src="assets/${x.k === 'gitaar' ? 'bh_gitaar' : 'sf_' + x.k}.webp" alt=""><b>${x.naam}</b>${heb ? '<span>Van jou</span>' : `<span class="bh-prijs"><img src="assets/munt1.webp" alt="munten">${x.munten}</span>`}</button>`; }).join('')}</div></div>`;
  tekenLied();
  $('#sf-speel').addEventListener('click', () => { if (band) { stopBand(); zegSchuur(uitleg); } else startBand(); });
  body.querySelectorAll('[data-gast]').forEach(x => x.addEventListener('click', () => { x.classList.remove('draait'); void x.offsetWidth; x.classList.add('draait'); const a = audio(); if (a) speelNoot(st.sf.klank, SCHUUR.noten[+x.dataset.gast % 6], a.currentTime + .01, a); }));
  body.querySelectorAll('[data-koop]').forEach(x => x.addEventListener('click', () => koopSchuur(+x.dataset.koop)));

}
function koopSchuur(i) {
  const f = st.sf, y = SCHUUR.spullen[i]; if (heeftBit(f.heb, i) || st.munten < y.munten) return;
  st.munten -= y.munten; f.heb |= 1 << i; const kl = SCHUUR.klanken.findIndex(q => q[2] === i); if (kl > 0) f.klank = kl;
  tekenVoorraad(); bewaarNu(); geluid.munt(); openSchuur(y.k, kl > 0 ? `De ${y.naam.toLowerCase()} is van jou. Start het feest en luister.` : 'Dat staat mooi.');
}
const proefKlank = (k, a) => [0, 2, 3, 5].forEach((n, i) => speelNoot(k, SCHUUR.noten[n], a.currentTime + .02 + i * .2, a));
function toonKoop(j) { // eerst luisteren, dan pas kopen
  const i = SCHUUR.klanken[j][2], y = SCHUUR.spullen[i], el = $('#sf-koop'), kan = st.munten >= y.munten;
  el.hidden = false; el.innerHTML = `<span>${kan ? `Zo klinkt de ${y.naam.toLowerCase()}.` : `Zo klinkt de ${y.naam.toLowerCase()}. Spaar nog ${y.munten - st.munten} munten.`}</span>${kan ? `<button class="knop knop-groen knop-klein" id="sf-koop-ja">Koop voor ${y.munten} munten</button>` : ''}`;
  const k = $('#sf-koop-ja'); if (k) k.addEventListener('click', () => koopSchuur(i));
}
/* de muziekhoek: 8 tikken per helft, 6 noten en 2 soorten slagwerk */
function tekenLied() {
  const f = st.sf, keus = (attr, i, tekst, aan) => `<button class="sf-knop" data-${attr}="${i}" aria-pressed="${aan}">${tekst}</button>`;
  $('#sf-lied').innerHTML = [0, 1, 2].map(i => keus('lied', i, `Liedje ${i + 1}`, f.nr === i)).join('');
  $('#sf-klank').innerHTML = SCHUUR.klanken.map(([k, naam, i], j) => {
    const plaatje = `<img src="assets/${k === 'gitaar' ? 'bh_gitaar' : 'sf_' + k}.webp" alt="">`;
    return i < 0 || heeftBit(f.heb, i) ? `<button class="sf-knop" data-klank="${j}" aria-pressed="${f.klank === j}">${plaatje}${naam}</button>` : `<button class="sf-knop sf-dicht" data-proef="${j}">${plaatje}${naam}<span class="bh-prijs"><img src="assets/munt1.webp" alt="munten">${SCHUUR.spullen[i].munten}</span></button>`;
  }).join('');
  const rijen = [6, 5, 4, 3, 2, 1, 't', 'k'];
  $('#sf-rooster').innerHTML = rijen.map(r => Array.from({ length: 8 }, (_, j) => {
    const i = sfDeel * 8 + j, [n, s] = tik16(i), aan = r === 't' ? s & 1 : r === 'k' ? s & 2 : n === r;
    const naam = r === 't' ? 'trom' : r === 'k' ? 'klap' : SCHUUR.notenNaam[r - 1];
    return `<button class="sf-vak sf-r${r} ${j === 4 ? 'sf-half' : ''}" data-tik="${i}" data-rij="${r}" aria-pressed="${!!aan}" aria-label="${naam}, tik ${i + 1}"></button>`;
  }).join('')).join('') ;
  const leeg = f.lied[f.nr] === LIED_LEEG, terug = leeg && sfWeg && sfWeg[0] === SID + f.nr;
  $('#sf-onder').innerHTML = keus('deel', 0, 'Deel 1', sfDeel === 0) + keus('deel', 1, 'Deel 2', sfDeel === 1) + '<i class="sf-gat"></i>' + SCHUUR.tempo.map((x, i) => keus('tempo', i, x[0], f.tempo === i)).join('') + `<i class="sf-gat"></i><button class="sf-knop" id="sf-leeg" ${leeg && !terug ? 'disabled' : ''}>${terug ? 'Zet terug' : 'Maak leeg'}</button>`;
}
body.addEventListener('click', e => {
  const x = e.target.closest('.sf-vak, .sf-knop'); if (!x || !sfOpen() || !$('#sf-rooster')) return;
  const f = st.sf, d = x.dataset, a = audio();
  if (d.rij) {
    const i = +d.tik; let [n, s] = tik16(i);
    if (d.rij === 't') s ^= 1; else if (d.rij === 'k') s ^= 2; else n = n === +d.rij ? 0 : +d.rij;
    const l = [...f.lied[f.nr]]; l[i] = (n + 7 * s).toString(36); f.lied[f.nr] = l.join('');
    if (a && !band) { if (d.rij === 't' ? s & 1 : d.rij === 'k' ? s & 2 : 0) speelSlag(d.rij === 't' ? 1 : 2, a.currentTime + .01, a); else if (+d.rij && n) speelNoot(f.klank, SCHUUR.noten[n - 1], a.currentTime + .01, a); }
    body.querySelectorAll(`[data-tik="${i}"]`).forEach(v => { const q = v.dataset.rij; v.setAttribute('aria-pressed', String(!!(q === 't' ? s & 1 : q === 'k' ? s & 2 : n === +q))); });
    const k = $('#sf-leeg'); k.disabled = f.lied[f.nr] === LIED_LEEG; k.textContent = 'Maak leeg'; bewaarNu(); return;
  }
  if (d.proef) { if (band) stopBand(); if (a) proefKlank(+d.proef, a); toonKoop(+d.proef); return; }
  $('#sf-koop').hidden = true;
  if (d.lied) { f.nr = +d.lied; sfDeel = 0; if (band) { if (f.lied[f.nr] === LIED_LEEG) stopBand(); else band.tik = 0; } }
  else if (d.klank) { f.klank = +d.klank; if (a && !band) proefKlank(f.klank, a); }
  else if (d.tempo) f.tempo = +d.tempo;
  else if (d.deel) sfDeel = +d.deel;
  else if (x.id === 'sf-leeg') { const nu = f.lied[f.nr]; if (nu === LIED_LEEG) { f.lied[f.nr] = sfWeg[1]; sfWeg = null; } else { sfWeg = [SID + f.nr, nu]; f.lied[f.nr] = LIED_LEEG; stopBand(); } }
  bewaarNu(); const w = Object.keys(d)[0], sel = x.id ? '#' + x.id : `.sf-knop[data-${w}="${d[w]}"]`; tekenLied(); const h = $(sel); if (h) h.focus({ preventScroll: true });
});
$('#schuur').addEventListener('click', () => openSchuur());
/* ---------- het spoor in de mist (tocht.js) ---------- */
function tekenTocht() { MV_TOCHT.losLopers($('#los-lopers'), st.sp); const el = $('#tocht'), wacht = missieEerst() > 0, k = MV_TOCHT.kaartje(st.sp, dagNr(), SID, wacht); el.classList.toggle('roept', k.roept && !wacht); el.innerHTML = k.html; }
$('#tocht').addEventListener('click', () => {
  if (sessie) return; audio(); if (missieEerst()) return toonMissie('Het spoor in de mist');
  MV_TOCHT.open({ body, openOefen, geluid, spreek: t => spreek(t), voorlees: () => st.lh.voorlees && stemKan(), sp: () => st.sp, dag: dagNr, speler: () => SID, bewaar: bewaarNu, open: () => !oefen.hidden && !!body.querySelector('.ts, .ts-wereld'), munt: () => { st.munten++; tekenVoorraad(); geluid.munt(); bewaarNu(); },
    niveaus: () => ({ kaart: ondState('meetkunde').niv, meten: ondState('meten').niv, lezen: ondState('lezen').niv }), startSessie: () => { sessie = { soort: 'tocht', wacht: true }; }, klaarSessie: () => { sessie = null; laatsteActie = 0; },
    beloon: (e, n) => { st.energie += e; if (n) gitaarMist = gitaarMist.concat(groei(n)); tekenVoorraad(); bonk('#pil-energie'); } });
});

['hout', 'steen'].forEach(x => $('#pil-' + x).addEventListener('click', () => {
  if (sessie) return;
  const i = st.geb.findIndex(g => !g.heel);
  if (i >= 0) openGebouw(i); else if (x === 'hout' && st.bh.n < BOOMHUT.delen.length) openBoomhut(); else lisa(`Je hebt ${st[x]} ${x}. Al je gebouwen zijn heel.`);
}));
$('#pil-energie').addEventListener('click', () => { if (!sessie) lisa(`Je hebt ${st.energie} energie. Meer energie verdien je met klussen en op de plekken van de boerderij.`); });

function nieuwMistveld() {
  if (Math.floor(st.groeiTotaal / GROEI_PER_VLAK) < MIST_VLAKKEN.length) return;
  st.mvNr++; st.groeiTotaal = 0;
  const vlakIdx = MIST_VLAKKEN.flat();
  const leeg = vlakIdx.filter(i => !st.velden[0][i]);
  leeg.forEach(i => { st.misten[0][i] = true; });
  const schat = [{ t: 'kist' }, { t: kies(['rots', 'stronk']) }, { t: 'struik' }, { t: kies(['kip', 'zaad']), lv: 2 }, { t: 'munt', lv: Math.min(3, 1 + Math.floor(st.mvNr / 2)) }];
  const plekken = leeg.slice().sort(() => Math.random() - .5);
  schat.forEach((d, j) => { if (plekken[j] != null) st.velden[0][plekken[j]] = d; });
  if (!leeg.length) { st.energie += 10; tekenVoorraad(); }
  tekenAlles(); bewaarNu();
  lisa(leeg.length ? `Kijk, achter de beek hangt nieuwe mist. Dit is mistveld ${st.mvNr}. Daaronder liggen vast nieuwe schatten.` : 'Je hele vallei is vrij. Als beloning krijg je 10 energie.');
}


/* ======================================================================
   OEFENTIJD bijhouden (alleen actieve tijd, per dag)
   ====================================================================== */
let laatsteActie = 0;
function telTijd() {
  if (oefen.hidden || !sessie) { laatsteActie = 0; return; }
  const nu = Date.now();
  if (laatsteActie) { const d = Math.min(nu - laatsteActie, 45000); const k = dagNr(); st.dg[k] = (st.dg[k] || 0) + Math.round(d / 1000); }
  laatsteActie = nu;
}
document.addEventListener('pointerdown', telTijd, true);
document.addEventListener('keydown', telTijd, true);

/* ======================================================================
   DE LANDBOUWSHOW — een korte oefentoets met alles door elkaar
   ====================================================================== */
function startShow() {
  if (missieEerst()) return toonMissie('de Landbouwshow');
  if (sessie) return;
  audio();
  openOefen('De Landbouwshow');
  $('#oefen-status').innerHTML = '';
  const vorige = st.show.length ? st.show[st.show.length - 1] : null;
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/kip5.webp" alt="">
    <h3>De Landbouwshow</h3><p>Op de show laat je zien wat je kunt. Je krijgt 13 vragen over rekenen en taal door elkaar, net als bij de toets.<br>Je hoort pas aan het eind hoe het ging. Neem rustig de tijd.${vorige ? `<br><span class="klein">Vorige keer had je er ${vorige[1]} van de ${vorige[2]} goed.</span>` : ''}</p>
    <div class="knoppen"><button class="knop knop-oranje" id="show-start">Doe mee</button></div></div>`;
  $('#show-start').addEventListener('click', () => {
    const lijst = window.MV_TAALHULP.schud(['tafels', 'getallen', 'getallen', 'geld', 'tijd', 'meten', 'meetkunde', 'spelling', 'spelling', 'woorden', 'woorden']).concat(['lezen', 'lezen']);
    sessie = { soort: 'show', lijst, ond: lijst[0], nr: 0, totaal: lijst.length, uitslag: [], energie: 0, log: [] };
    volgendeVraag();
  });
}
function controleerShow() {
  const v = sessie.vraag;
  if (sessie.invoer === '') return;
  const goed = v.keuzes || v.invoer === 'letters' ? sessie.invoer === v.ant : Math.abs(waarde(sessie.invoer) - v.ant) < 1e-9;
  if (v.keuzes && sessie.gekozen) sessie.gekozen.classList.add('gekozen');
  registreer(goed);
  sessie.uitslag[sessie.nr] = goed ? 1 : 0;
  sessie.log.push({ ond: sessie.ond, vraag: platteTekst((v.tekst || '') + ' ' + (v.som || '')).slice(0, 140), ant: antTonen(v), jij: v.keuzes || v.invoer === 'letters' ? sessie.invoer : (v.vorm === 'geld' ? '€ ' : '') + sessie.invoer, goed });
  geluid.tik();
  const t = $('#terug'); if (t) { t.className = 'terugkoppeling'; t.textContent = 'Genoteerd.'; }
  sessie.wacht = true;
  setTimeout(() => { if (!sessie || sessie.soort !== 'show') return; sessie.wacht = false; sessie.nr++; volgendeVraag(); }, 600);
}
function eindeShow() {
  const goed = sessie.uitslag.filter(x => x === 1).length, tot = sessie.totaal;
  st.show.push([dagNr(), goed, tot]); const afw = telRonde();
  const lint = goed >= 11 ? ['goud', 'Gouden lint'] : goed >= 9 ? ['zilver', 'Zilveren lint'] : goed >= 7 ? ['brons', 'Bronzen lint'] : ['groen', 'Deelnemerslint'];
  const e = 4 + goed; st.energie += e; groeiNa(goed); tekenVoorraad();
  const vrij = sessie.mistVrij || [];
  sessie.wacht = true;
  const fout = sessie.log.filter(x => !x.goed);
  body.innerHTML = `<div class="einde show-einde"><div class="lint lint-${lint[0]}"><span>${goed}</span></div>
    <h3>${lint[1]}</h3>
    <p>Je had er <b>${goed} van de ${tot}</b> goed. Je verdiende <b>${e} energie</b>.</p>
    ${fout.length ? `<details class="nakijk"><summary>Bekijk wat nog niet goed ging (${fout.length})</summary><ul>${fout.map(x => `<li><span class="klein">${PLEK[x.ond].naam}</span><br>${x.vraag}<br>Jij: <s>${x.jij}</s> &nbsp; Goed: <b>${x.ant}</b></li>`).join('')}</ul></details>` : '<p>Alles goed. Wat knap.</p>'}${afw}
    <div class="knoppen"><button class="knop knop-groen" id="naar-veld">Naar de boerderij</button></div></div>`;
  $('#oefen-status').innerHTML = '';
  $('#naar-veld').addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); });
  bewaarNu();
}
$('#btn-show').addEventListener('click', startShow);

/* ======================================================================
   OUDERSCHERM
   ====================================================================== */
const TOETS_DAG = Math.floor(Date.UTC(2027, 0, 18) / 864e5); // maandag 18 januari 2027
const NAAM_OND = { tafels: 'Tafels en delen', getallen: 'Getallen en bewerkingen', geld: 'Geld', tijd: 'Tijd en kalender', meten: 'Meten, wegen en grafieken', meetkunde: 'Meetkunde', spelling: 'Spelling', woorden: 'Woordenschat', lezen: 'Begrijpend lezen', snel: 'Snel lezen (flitswoorden)' };
const datumVan = d => new Date(d * 864e5).toLocaleDateString('nl-NL', { timeZone: 'UTC', weekday: 'short', day: 'numeric', month: 'short' });
function spelerData(id) {
  if (id === SID) { bewaarNu(); }
  return leesCookie(id);
}
const schrijfSpelerData = schrijfOpslag;
function hwLijst(l) {
  if (!l.length) return '<p class="klein">Er staan nu geen woorden of sommen op de lijst.</p>';
  const NAAM = { ww: 'tegenwoordige tijd', wwvt: 'verleden tijd', wwvd: 'voltooid deelwoord', meervoud: 'meervoud', synoniem: 'zelfde betekenis', tegendeel: 'tegenovergestelde', wwvoor: 'ik, hij of wij', wwsterk: 'verleden tijd', wwbijv: 'bijvoeglijk gebruikt', voegsel: 'stukjes van woorden', meerduidig: 'meer betekenissen' };
  const toon = x => { if (!isSom(x.s)) return x.id; const v = somUitId(x.s, x.id); if (!v) return ''; return x.s === 'rest' ? v.som.replace(' = … rest …', ' (met rest)') : x.s === 'ontbreekt' ? v.som.replace('…', v.ant) : `${v.som} ${antTekst(v)}`; };
  return [['tafels', 'Tafels en delen'], ['spelling', 'Spelling'], ['woorden', 'Woordenschat'], ['snel', 'Flitswoorden']].map(([k, t]) => {
    const w = l.filter(x => hwOnd(x.s) === k); if (!w.length) return '';
    return `<p class="hw-kop"><b>${t}</b></p><ul class="hw-lijst">${w.map(x => `<li>${toon(x)}${NAAM[x.s] ? ` <span class="klein">(${NAAM[x.s]})</span>` : ''} <span class="hw-stip" aria-label="${x.f} van 3 keer goed">${[0, 1, 2].map(i => `<i class="${i < x.f ? 'aan' : ''}"></i>`).join('')}</span></li>`).join('')}</ul>`;
  }).join('');
}
function ondUit(s, k, id) {
  if (k === 'tafels') { const n = s.n || {}; return { niv: n.niv || 0, hist: n.hist || [], goed: n.goed || 0, tot: n.tot || 0, laatst: n.laatst || 0 }; }
  const x = s.od && s.od[k];
  if (!x) return { niv: id ? SPELERS[id].start : 0, hist: [], goed: 0, tot: 0, laatst: 0 };
  if (!Array.isArray(x)) return { niv: x.niv, hist: x.hist || [], goed: x.goed || 0, tot: x.tot || 0, laatst: x.laatst || 0 };
  return { niv: x[0], hist: [...String(x[1] || '')].map(Number), goed: x[5] || 0, tot: x[6] || 0, laatst: x[4] || 0 };
}
function zetNiveauIn(s, k, niv) {
  if (k === 'tafels') { s.n = Object.assign(s.n || {}, { niv, start: niv, hist: [] }); return; }
  let x = s.od[k];
  if (!Array.isArray(x)) x = [0, '', 0, 0, 0, 0, 0, 0, ''];
  x[0] = niv; x[1] = ''; x[3] = niv; s.od[k] = x;
}
/* Groei: vergelijk de nieuwste helft van de laatste 20 antwoorden met de helft ervoor.
   Waarde per antwoord = niveau + goed (1) of fout (0). Een niveau erbij weegt dus zwaarder dan een paar foutjes. */
const GR_MAX = 20, GR_MIN = 12, GR_VERSCHIL = .3;
const grTeken = (niv, goed) => niv < 0 ? (goed ? 'z' : 'y') : (niv * 2 + (goed ? 1 : 0)).toString(36); // y en z zijn E4
const grWaarde = c => { const n = c === 'y' ? -2 : c === 'z' ? -1 : parseInt(c, 36); return (n >> 1) + (n & 1); };
const grTekst = gr => Object.keys(NAAM_OND).map(k => gr[k] || '').join('.');
function grUit(s, id) {
  const ks = Object.keys(NAAM_OND), gr = {};
  if (typeof s.gr === 'string') { s.gr.split('.').forEach((x, i) => { if (ks[i]) gr[ks[i]] = x; }); return gr; }
  // stand van vóór de pijltjes: opbouwen uit de reservekopieën en de laatste antwoorden
  const reeks = [...leesKopieen(id).map(k => k.s), s];
  ks.forEach(k => {
    let tot = 0, start = null, h = '';
    reeks.forEach(x => {
      const o = ondUit(x, k, id), b = k === 'tafels' ? (x.n || {}).start : ((x.od || {})[k] || [])[3];
      if (o.tot < tot) { h = ''; tot = 0; } // een oudere stand teruggezet
      if (start !== null && b !== start) h = ''; // niveau met de hand ingesteld
      start = b; const nieuw = o.tot - tot; tot = o.tot;
      if (nieuw > 0) h += o.hist.slice(-nieuw).map(g => grTeken(o.niv, g)).join('');
    });
    gr[k] = h.slice(-GR_MAX);
  });
  return gr;
}
function groeiVan(h) { // 1 = groei, 0 = gelijk, -1 = zakt, null = nog te weinig antwoorden
  if (!h || h.length < GR_MIN) return null;
  const w = [...h].map(grWaarde), m = Math.floor(w.length / 2), gem = l => l.reduce((a, b) => a + b, 0) / l.length;
  const d = gem(w.slice(-m)) - gem(w.slice(0, m)); return d >= GR_VERSCHIL - 1e-9 ? 1 : d <= -GR_VERSCHIL + 1e-9 ? -1 : 0;
}
const GROEI = { '1': ['op', 'M8 14V3M3 7.5L8 2.5L13 7.5', 'groeit'], '0': ['gelijk', 'M2.5 5.5H13.5M2.5 11H13.5', 'blijft gelijk'], '-1': ['neer', 'M8 2V13M3 8.5L8 13.5L13 8.5', 'zakt'] };
const groeiSvg = w => `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="${GROEI[w][1]}"/></svg>`;
function groeiTeken(h) { const w = groeiVan(h), g = GROEI[w]; return g ? `<span class="groei ${g[0]}" role="img" aria-label="${g[2]}" title="${g[2]}">${groeiSvg(w)}</span>` : '<span class="groei"></span>'; }

function dagenUit(s) { const d = {}; String(s.dg || '').split('.').filter(Boolean).forEach(x => { const [a, b] = x.split('-'); d[a] = +b; }); return d; }

const vragenIn = s => Object.keys(NAAM_OND).reduce((a, k) => a + ondUit(s, k).tot, 0);
const codeDag = () => +(lsLees('mistvallei_code') || koekLees('mv_code') || 0);
function tekenCodeTip() { // eens per week een herinnering, alleen als er al geoefend is
  const nodig = dagNr() - codeDag() >= 7 && Object.keys(SPELERS).some(id => { const s = leesOpslag(id); return s && !s.nieuw && vragenIn(s) >= 20; });
  $('#btn-ouders').textContent = nodig ? 'Voor ouders: bewaar een nieuwe voortgangscode' : 'Voor ouders';
  $('#kies-tip').hidden = !nodig;
}
function openOuders() {
  if (sessie) return;
  openOefen('Ouderscherm');
  $('#oefen-status').innerHTML = '';
  const pin = koekLees('mv_ouder');
  if (!pin) {
    body.innerHTML = `<div class="ouder-pin"><p>Kies een pincode van 4 cijfers voor het ouderscherm. Zo kunnen de jongens hier niet zomaar komen.</p>
      <input id="pin1" inputmode="numeric" maxlength="4" autocomplete="off" class="pin-veld" aria-label="Nieuwe pincode"><div class="knoppen"><button class="knop knop-groen" id="pin-ok">Bewaar pincode</button></div><p class="klein" id="pin-tip"></p></div>`;
    $('#pin1').focus();
    $('#pin-ok').addEventListener('click', () => { const v = $('#pin1').value; if (!/^\d{4}$/.test(v)) { $('#pin-tip').textContent = 'Gebruik precies 4 cijfers.'; return; } koekZet('mv_ouder', v); toonOuders(SID); });
    return;
  }
  body.innerHTML = `<div class="ouder-pin"><p>Typ de pincode voor het ouderscherm.</p>
    <input id="pin1" type="password" inputmode="numeric" maxlength="4" autocomplete="off" class="pin-veld" aria-label="Pincode"><p class="klein" id="pin-tip"></p></div>`;
  $('#pin1').focus();
  $('#pin1').addEventListener('input', e => { if (e.target.value.length === 4) { if (e.target.value === pin) toonOuders(SID); else { $('#pin-tip').textContent = 'Die code klopt niet.'; e.target.value = ''; } } });
}
function toonOuders(id) {
  const s = spelerData(id) || {};
  const nu = dagNr(), gr = grUit(s, id);
  const dagen = dagenUit(s);
  // weken van maandag tot zondag, vanaf de week van vandaag (of eerder als er al geoefend is) tot de toetsweek
  const eerste = Math.min(nu, ...Object.keys(dagen).map(Number));
  const maandag = d => d - ((new Date(d * 864e5).getUTCDay() + 6) % 7);
  const weken = [];
  for (let w = maandag(eerste); w < TOETS_DAG; w += 7) weken.push(w);
  const momenten = Object.values(dagen).filter(x => x >= 600).length;
  const totMin = Math.round(Object.values(dagen).reduce((a, b) => a + b, 0) / 60);
  const weekRij = w => {
    const cel = d => { const sec = dagen[d] || 0, m = Math.round(sec / 60); const cls = d > nu ? 'toekomst' : sec >= 600 ? 'vol' : sec > 0 ? 'half' : ''; return `<td class="dag ${cls} ${d === nu ? 'vandaag' : ''}" title="${datumVan(d)}">${sec ? m + '′' : d > nu ? '' : '·'}</td>`; };
    const n = [0, 1, 2, 3, 4, 5, 6].filter(i => (dagen[w + i] || 0) >= 600).length;
    return `<tr><th>${datumVan(w).replace(/^\w+\.? /, '')}</th>${[0, 1, 2, 3, 4, 5, 6].map(i => cel(w + i)).join('')}<td class="wk-tel ${n >= 3 ? 'ok' : ''}">${n}/3</td></tr>`;
  };
  const rijen = Object.keys(NAAM_OND).map(k => {
    const o = ondUit(s, k, id);
    const recent = o.hist.length ? Math.round(o.hist.reduce((a, b) => a + b, 0) / o.hist.length * 100) : null;
    const totaal = o.tot ? Math.round(o.goed / o.tot * 100) : null;
    return { k, o, recent, totaal };
  });
  const geoefend = rijen.filter(r => r.o.tot >= 5).sort((a, b) => (a.recent ?? 100) - (b.recent ?? 100));
  const zwak = geoefend.slice(0, 2).filter(r => (r.recent ?? 100) < 70).map(r => NAAM_OND[r.k].toLowerCase());
  const nooit = rijen.filter(r => r.o.tot === 0).map(r => NAAM_OND[r.k].toLowerCase());
  const lm = s.lm || {};
  const lmTekst = [1, 2, 3].map(k => (lm[k] || []).length ? `kaart ${k}: ${lm[k].join(', ')}` : '').filter(Boolean).join(' · ') || 'nog niet gedaan';
  const shows = String(s.sh || '').split('.').filter(Boolean).map(x => x.split('-').map(Number));
  const lhStr = s.lh || (SPELERS[id].leeshulp ? '111' : '000');
  const dagenTot = TOETS_DAG - nu;
  const plan = bouwPlanning(leesBh(s.bh)), vjS = leesVj(s.vj), sfS = leesSf(s.sf);
  const kopieen = leesKopieen(id).reverse(), afS = leesAf(s.af), afDicht = PLEKKEN.filter(p => rustIn(afS, p.k));
  body.innerHTML = `<div class="ouders">
    <div class="ouder-tabs">${Object.entries(SPELERS).map(([sid, p]) => `<button class="knop knop-klein ${sid === id ? 'knop-oranje' : 'knop-licht'}" data-tab="${sid}">${p.naam} <span class="klein">groep ${p.groep}</span></button>`).join('')}</div>
    <section><h3>Oefenmomenten tot de toets</h3>
      <p>${dagenTot > 0 ? `Nog <b>${dagenTot} dagen</b> tot de toetsweek van maandag 18 januari.` : 'De toetsweek is begonnen.'} Advies: ongeveer <b>3 oefenmomenten per week van minimaal 10 minuten</b>. Vaker of langer mag altijd.</p>
      <p>Tot nu toe: <b>${momenten}</b> oefenmoment${momenten === 1 ? '' : 'en'} van 10 minuten of langer, samen <b>${totMin} minuten</b> actief geoefend.</p>
      <div class="tabel-scroll"><table class="kalender"><thead><tr><th>week van</th><th>ma</th><th>di</th><th>wo</th><th>do</th><th>vr</th><th>za</th><th>zo</th><th>≥10′</th></tr></thead><tbody>${weken.map(weekRij).join('')}</tbody></table></div>
      <p class="klein">Groen: minimaal 10 minuten geoefend. Oranje: korter. Alleen tijd waarin echt iets gedaan wordt telt mee.</p>
    </section>
    <section><h3>Elke dag even aan de boomhut</h3>
      ${plan.length ? `<p>Minimaal <b>1 klus per dag</b>, ongeveer 3 minuten. Daarna mag ${SPELERS[id].naam} gratis één onderdeel bouwen. Slaat hij een dag over, dan schuift de planning vanzelf door.</p>
      <ol class="bh-planning">${plan.map(([d, wat]) => `<li class="${d === nu ? 'vandaag' : ''}"><b>${d === nu ? 'vandaag' : datumVan(d)}</b><span>${wat}</span></li>`).join('')}</ol>
      <p class="klein">Met eigen munten en hout mag hij ook sneller bouwen.</p>` : '<p>De boomhut is helemaal af. De kleuren en spullen mag hij blijven veranderen.</p>'}
    </section>
    <section><h3>De vijver</h3>
      <p><b>${vjStukken(vjS)} van de ${VIJVER.schat.length}</b> stukken gegraven, <b>${vjS.vis.filter(v => v[0]).length} van de ${VIJVER.vissen.length}</b> vissoorten gevangen, ${vjS.vis.reduce((a, v) => a + v[0], 0)} vissen in totaal.</p>
      <p>Elke dag na de eerste klus krijgt ${SPELERS[id].naam} een extra schep en worm. Ook elke ${VIJVER.per} goede antwoorden geven een schep en een worm. Is de vijver af, dan gaat het vissen gewoon door.</p>
    </section>
    <section><h3>Het dorp</h3>
      ${MV_DORP.ouderTekst(s.dp, SPELERS[id].naam)}
    </section>
    <section><h3>De rivier: topografie</h3>
      ${MV_RIVIER.ouderTekst(s.rv, id, SPELERS[id].naam, datumVan)}
    </section>
    <section><h3>Het schuurfeest</h3>
      <p>${sfS.n < SCHUUR.delen.length ? `<b>${sfS.n} van de ${SCHUUR.delen.length}</b> delen van de schuur zijn opgeknapt. Dat kost munten en steen.` : `De schuur is open. ${SPELERS[id].naam} heeft <b>${SCHUUR.spullen.filter((_, i) => heeftBit(sfS.heb, i)).length} van de ${SCHUUR.spullen.length}</b> spullen en ${sfS.lied.filter(l => l !== LIED_LEEG).length} van de 3 liedjes gevuld.`}</p>
      <p>Is de schuur open, dan komt er bij elke ${SCHUUR.perGast} goede antwoorden een nieuwe gast dansen, tot alle ${SCHUUR.gasten.length} er zijn.</p>
    </section>
    <section><h3>Het spoor in de mist</h3>
      ${MV_TOCHT.ouderTekst(s.sp, SPELERS[id].naam, datumVan)}
    </section>
    <section><h3>De gitaarhoek</h3>
      ${MV_GITAAR.ouderTekst(s.gi, SPELERS[id].naam, datumVan)}
      <p class="klein">De microfoon luistert alleen mee tijdens het oefenen. Het geluid blijft op het apparaat en wordt niet opgenomen. Het spel hoort of de tonen kloppen en op tijd komen. Zijn houding ziet alleen zijn leraar. Deze tijd telt niet mee als oefentijd voor de toets.</p>
    </section>
    <section><h3>Onderdelen en niveau</h3>
      ${zwak.length || nooit.length ? `<p class="advies">${zwak.length ? `Aandacht voor: <b>${zwak.join('</b> en <b>')}</b>. ` : ''}${nooit.length ? `Nog niet geoefend: ${nooit.join(', ')}.` : ''}</p>` : ''}
      <div class="tabel-scroll"><table class="onderdelen"><thead><tr><th>Onderdeel</th><th>Niveau</th><th>Laatste 10</th><th>Alles</th><th>Laatst</th></tr></thead><tbody>
      ${rijen.map(r => `<tr><td>${NAAM_OND[r.k]}</td><td><select data-niv="${r.k}" aria-label="Niveau ${NAAM_OND[r.k]}">${NIV_LIJST.map(i => `<option value="${i}" ${i === r.o.niv ? 'selected' : ''}>${NIVEAUS[i]}</option>`).join('')}</select>${groeiTeken(gr[r.k])}</td>
        <td>${r.recent == null ? '–' : r.recent + '%'}</td><td>${r.totaal == null ? '–' : `${r.totaal}% <span class="klein">(${r.o.tot})</span>`}</td><td>${r.o.laatst ? datumVan(r.o.laatst) : '–'}</td></tr>`).join('')}
      </tbody></table></div>
      <p class="klein groei-uitleg"><span class="groei op">${groeiSvg(1)}</span> groeit <span class="groei gelijk">${groeiSvg(0)}</span> blijft gelijk <span class="groei neer">${groeiSvg(-1)}</span> zakt. Dit vergelijkt zijn laatste 10 antwoorden met de 10 daarvoor. Een niveau omhoog of omlaag telt mee. Staat er niets, dan heeft het spel nog te weinig bewaarde antwoorden om te vergelijken. Dat kan ook na een niveau dat je zelf hebt ingesteld.</p>
      <p class="klein">Het niveau past zich vanzelf aan: omhoog na 8 van de 10 goed, omlaag als het echt niet lukt. Hier kun je het ook zelf instellen, bijvoorbeeld een onderdeel al op M6 laten oefenen. De jongens zien hun niveau niet.</p>
    </section>
    <section><h3>Woorden en sommen die terugkomen</h3>
      <p>Gaat een woord of een som uit het kippenhok fout, dan komt die dezelfde dag terug, daarna na 1 dag en na nog 4 dagen. Drie keer in één keer goed: dan gaat die van de lijst.${s.hk || s.hks ? ` Al geleerd: ${[s.hk ? `<b>${s.hk}</b> ${s.hk === 1 ? 'woord' : 'woorden'}` : '', s.hks ? `<b>${s.hks}</b> ${s.hks === 1 ? 'som' : 'sommen'}` : ''].filter(Boolean).join(' en ')}.` : ''}</p>
      ${hwLijst(leesHw(s.hw))}
    </section>
    <section><h3>Snel lezen en de Landbouwshow</h3>
      <p>Leesminuut (woorden per minuut): ${lmTekst}<br>Tractorrace record: ${s.tr || 0} zinnen · Eierrace record: ${s.rr || 0} sommen<br>
      Landbouwshow: ${shows.length ? shows.map(x => `${datumVan(x[0])}: ${x[1]}/${x[2]}`).join(' · ') : 'nog niet gedaan'}</p>
    </section>
    <section><h3>De dagmissie</h3>
      <p>Speelt ${SPELERS[id].naam} op een dag, dan doet hij eerst vier korte klussen van samen ongeveer 10 minuten. Daarna mag hij vrij oefenen. Er zitten <b>2 of 3 aandachtsgebieden</b> in en <b>1 of 2 dingen die al beter gaan</b>. De laatste klus is er altijd een die goed gaat.</p>
      ${s.kb && s.kb.dag === vandaag() && s.kb.a ? `<p>Vandaag extra aandacht voor: <b>${s.kb.a.map(k => NAAM_OND[k].toLowerCase()).join('</b>, <b>')}</b>. Gaat al beter: <b>${s.kb.lijst.filter(k => !s.kb.a.includes(k)).map(k => NAAM_OND[k].toLowerCase()).join('</b> en <b>')}</b>. Klaar: ${s.kb.klaar.length} van ${s.kb.lijst.length}.</p>` : ''}
      <label class="schakel klein-schakel"><input type="checkbox" id="missie-aan" ${s.vrij ? '' : 'checked'}><span class="schakel-bol"></span><span>Eerst de dagmissie, dan vrij oefenen</span></label>
      <p class="klein">Een dag niet spelen mag gewoon. Een aandachtsgebied is een onderdeel waarvan de laatste antwoorden minder dan 70% goed waren, of dat hij nog nooit deed. De jongens zien niet welke dat zijn. Boerderij, boomhut, vijver, schuur en gitaar blijven altijd open.</p>
    </section>
    <section><h3>Afwisselen</h3>
      <p>Heeft ${SPELERS[id].naam} ${AF.rondes} keer op dezelfde plek geoefend, dan gaat die plek even dicht. Na <b>${AF.anders} verschillende andere dingen</b> gaat die weer open. Heen en weer gaan tussen twee plekken helpt dus niet. De klussen van vandaag kan hij altijd doen.</p>
      ${afS.uit ? '' : `<p>${afDicht.length ? `Nu dicht: <b>${afDicht.map(p => p.kort.toLowerCase()).join('</b> en <b>')}</b>.` : 'Op dit moment is alles open.'}</p>`}
      <label class="schakel klein-schakel"><input type="checkbox" id="af-aan" ${afS.uit ? '' : 'checked'}><span class="schakel-bol"></span><span>Afwisselen staat aan</span></label>
      <p class="klein">Vissen, bouwen, muziek, gitaar en de speurtochten vallen hier niet onder en tellen ook niet mee als iets anders.</p>
    </section>
    <section><h3>Leeshulp</h3>
      ${[['ruim', 'Grotere letters en meer ruimte'], ['voorlees', 'Voorleesknop bij teksten en vragen'], ['flits', 'Flitswoorden langer in beeld']].map(([k, t], i) => `<label class="schakel klein-schakel"><input type="checkbox" data-olh="${i}" ${lhStr[i] === '1' ? 'checked' : ''}><span class="schakel-bol"></span><span>${t}</span></label>`).join('')}
    </section>
    <section><h3>Verder spelen op een ander apparaat</h3>
      <p>Met deze code neem je de voortgang van <b>beide jongens</b> mee naar een andere computer of tablet. Kopieer de code, open daar de Mistvallei, ga naar het ouderscherm en plak de code.</p>
      <p>Bewaar ook elke week een code in een notitie of mail. Wist het apparaat zijn gegevens, dan zet je alles daarmee terug. ${codeDag() ? `Laatste code: <b>${datumVan(codeDag())}</b>.` : 'Je hebt op dit apparaat nog geen code gemaakt.'}</p>
      <div class="knoppen links"><button class="knop knop-licht" id="code-maak">Maak code</button></div>
      <textarea id="code-uit" class="code-veld" readonly hidden aria-label="Voortgangscode"></textarea>
      <p class="klein" id="code-tip"></p>
      <textarea id="code-in" class="code-veld" placeholder="Plak hier een code van een ander apparaat" aria-label="Code plakken"></textarea>
      <div class="knoppen links"><button class="knop knop-licht" id="code-laad">Code gebruiken</button></div>
      <p class="klein" id="code-in-tip"></p>
    </section>
    <section><h3>Reservekopieën van ${SPELERS[id].naam}</h3>
      <p>Het spel maakt elke speeldag vanzelf een kopie op dit apparaat. Gaat er iets mis, dan zet je hier een eerdere stand terug.</p>
      ${kopieen.length ? `<ul class="kopieen">${kopieen.map((k, i) => `<li><span><b>${datumVan(k.d)}, ${new Date(k.t).toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</b>${k.w ? ` <span class="klein">${k.w}</span>` : ''}<br><span class="klein">${vragenIn(k.s)} vragen gedaan · ${k.s.e} energie</span></span><button class="knop knop-klein knop-licht" data-kopie="${i}">Terugzetten</button></li>`).join('')}</ul>` : '<p class="klein">Er is nog geen kopie. De eerste komt er zodra hij het spel opnieuw opent.</p>'}
    </section>
    <section><h3>Overig</h3>
      <div class="knoppen links"><button class="knop knop-licht" id="pin-wis">Pincode wijzigen</button><button class="knop knop-rood" id="speler-wis">Voortgang van ${SPELERS[id].naam} wissen</button></div>
      <p class="klein" id="overig-tip"></p>
      <p class="klein">Klanken van de instrumenten: <a href="https://github.com/gleitz/midi-js-soundfonts" target="_blank" rel="noopener">FluidR3 GM</a>, licentie <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>, ingekort.</p>
    </section>
  </div>`;
  body.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => toonOuders(b.dataset.tab)));
  // actieve speler: direct in het spel aanpassen; andere speler: in diens opslag
  const pasAan = fn => { const d = leesCookie(id) || leegSpeler(id); fn(d); schrijfSpelerData(id, d); };
  body.querySelectorAll('[data-niv]').forEach(sel => sel.addEventListener('change', () => {
    const k = sel.dataset.niv, niv = +sel.value;
    if (id === SID) { const o = ondState(k); o.niv = niv; o.start = niv; o.hist = []; st.gr[k] = ''; bewaarNu(); }
    else pasAan(d => { const g = grUit(d, id); g[k] = ''; d.gr = grTekst(g); d.od = d.od || {}; zetNiveauIn(d, k, niv); });
    sel.nextElementSibling.outerHTML = groeiTeken(''); // zelf ingesteld: opnieuw beginnen met vergelijken
  }));
  const LH = ['ruim', 'voorlees', 'flits'];
  body.querySelectorAll('[data-olh]').forEach(c => c.addEventListener('change', () => {
    const i = +c.dataset.olh;
    if (id === SID) { st.lh[LH[i]] = c.checked; pasLeeshulpToe(); bewaarNu(); }
    else pasAan(d => { const a = (d.lh || lhStr).split(''); a[i] = c.checked ? '1' : '0'; d.lh = a.join(''); });
  }));
  $('#missie-aan').addEventListener('change', e => { const v = !e.target.checked; if (id === SID) { st.vrij = v; bewaarNu(); tekenKlussen(); } else pasAan(d => { d.vrij = v ? 1 : 0; }); });
  $('#af-aan').addEventListener('change', e => {
    const uit = !e.target.checked;
    if (id === SID) { st.af.uit = uit; bewaarNu(); } else pasAan(d => { d.af = (uit ? '-' : '') + leesAf(d.af).h; });
    toonOuders(id); $('#af-aan').focus();
  });
  $('#code-maak').addEventListener('click', async () => {
    const c = await maakCode(); koekZet('mv_code', String(dagNr())); lsZet('mistvallei_code', String(dagNr())); tekenCodeTip(); const t = $('#code-uit'); t.hidden = false; t.value = c; t.select();
    try { await navigator.clipboard.writeText(c); $('#code-tip').textContent = 'De code is gekopieerd. Plak hem op het andere apparaat.'; } catch (e) { $('#code-tip').textContent = 'Selecteer de code en kopieer hem.'; }
  });
  $('#code-laad').addEventListener('click', async () => {
    bewaarNu(); const ok = await leesCode($('#code-in').value.trim());
    $('#code-in-tip').textContent = ok ? 'De voortgang is overgezet. Kies hierna wie er speelt.' : 'Deze code werkt niet. Kopieer hem nog een keer helemaal.';
    if (ok) { geladen = false; setTimeout(naarKeuze, 1200); }
  });
  body.querySelectorAll('[data-kopie]').forEach(b => b.addEventListener('click', () => {
    if (!b.dataset.zeker) { b.dataset.zeker = 1; b.textContent = 'Zeker weten?'; return; }
    maakKopie(id, 'voor het terugzetten'); schrijfOpslag(id, JSON.parse(JSON.stringify(kopieen[+b.dataset.kopie].s)));
    geladen = false; naarKeuze();
  }));
  $('#pin-wis').addEventListener('click', () => { koekZet('mv_ouder', ''); GEHEUGEN.mv_ouder = null; openOuders(); });
  $('#speler-wis').addEventListener('click', e => {
    const b = e.currentTarget;
    if (!b.dataset.zeker) { b.dataset.zeker = 1; b.textContent = `Zeker weten? Tik nog een keer`; return; }
    wisOpslag(id);
    if (id === SID) { herlaadSpeler(); return; }
    $('#overig-tip').textContent = `De voortgang van ${SPELERS[id].naam} is gewist.`;
  });
}
function leegSpeler(id) { return { v: 1, e: 6, m: 0, h: 0, s: 0, b: '', mi: '', o: [], n: { niv: SPELERS[id].start, hist: [], hulp: {}, fouten: {}, reeks: 0, start: SPELERS[id].start }, od: {}, nieuw: 1 }; }
function naarKeuze() { oefen.hidden = true; document.body.style.overflow = ''; sessie = null; zetSessieSpeler(''); gewisseld = true; geladen = false; resetSt(); kiesSpeler(); }
function herlaadSpeler() { oefen.hidden = true; document.body.style.overflow = ''; sessie = null; resetSt(); geladen = false; start(); }
$('#btn-ouders').addEventListener('click', openOuders);

/* ---------- voortgangscode ---------- */
const b64 = u8 => { let s = ''; u8.forEach(c => { s += String.fromCharCode(c); }); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const unb64 = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); };
async function maakCode() {
  bewaarNu();
  const alles = {}; Object.keys(SPELERS).forEach(id => { const d = leesOpslag(id); if (d) alles[id] = d; });
  const tekst = new TextEncoder().encode(JSON.stringify(alles));
  if (window.CompressionStream) {
    try { const buf = await new Response(new Blob([tekst]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); return 'MV1.' + b64(new Uint8Array(buf)); } catch (e) {}
  }
  return 'MV0.' + b64(tekst);
}
async function leesCode(c) {
  try {
    c = c.replace(/\s+/g, '');
    const [kop, data] = [c.slice(0, 4), c.slice(4)];
    let bytes = unb64(data);
    if (kop === 'MV1.') bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else if (kop !== 'MV0.') return false;
    const alles = JSON.parse(new TextDecoder().decode(bytes));
    let n = 0;
    Object.keys(SPELERS).forEach(id => { if (alles[id] && alles[id].v === 1) { maakKopie(id, 'voor het overzetten'); schrijfSpelerData(id, alles[id]); n++; } });
    return n > 0;
  } catch (e) { return false; }
}

/* ======================================================================
   PLEKKEN OP DE BOERDERIJ en HET KLUSSENBORD
   ====================================================================== */
const KLUS_VRAGEN = 3, KLUS_AANTAL = 4;
function tekenPlekken() {
  const el = $('#plekken'); el.innerHTML = '';
  PLEKKEN.forEach(p => {
    const b = document.createElement('button'); b.className = 'plek'; b.dataset.plek = p.k;
    b.title = `${p.naam}: ${p.kort}`;
    b.innerHTML = `<img src="assets/${p.img}.webp" alt=""><span class="plek-naam">${({ tafels: 'Kippen', getallen: 'Akker', geld: 'Markt', tijd: 'Stal', meten: 'Silo', meetkunde: 'Bouwen', spelling: 'Post', woorden: 'Molen', lezen: 'Schuur', snel: 'Tractor' })[p.k] || p.naam}</span>`;
    b.addEventListener('click', () => openPlek(p.k)); el.appendChild(b);
  });
}
function openPlek(k) {
  audio(); if (missieEerst()) return toonMissie(PLEK[k].naam.toLowerCase()); if (rust(k)) return toonRust(k);
  const p = PLEK[k];
  sessie = { soort: 'plek', ond: k, wacht: true };
  openOefen(p.naam);
  $('#oefen-status').innerHTML = '';
  const LISA = {
    tafels: 'Hier oefen je de tafels en het delen. Elke goede som geeft energie.',
    getallen: 'Op de akker reken je met getallen, plussommen en minsommen. Elke goede som geeft energie.',
    geld: 'Bij de marktkraam reken je met geld: betalen, wisselgeld en aanbiedingen.',
    tijd: 'In de koeienstal oefen je klokkijken, tijd en de kalender.',
    meten: 'Bij de silo en de melktank meet en weeg je, en lees je grafieken af.',
    meetkunde: 'In de timmerwerkplaats bouw je met blokken, zoek je spiegelbeelden en lees je de plattegrond van de boerderij.',
    spelling: 'Bij de brievenbus schrijf je briefjes voor de buren. Zo oefen je spelling, hoofdletters en leestekens.' + ' Bij het dictee hoor je het woord en schrijf je het op.',
    woorden: 'In de molen oefen je wat woorden betekenen, en woorden die hetzelfde of juist het tegenovergestelde betekenen.',
    lezen: 'In de hooischuur lees je korte verhalen en teksten. Daarna beantwoord je vragen. Je mag de tekst zo vaak teruglezen als je wilt.',
    snel: 'Bij de tractorschuur oefen je snel lezen. Flitswoorden zie je maar heel even. In de Tractorrace lees je zo veel mogelijk zinnen in één minuut. En bij de Leesminuut lees je hardop een lijst woorden.',
  };
  body.innerHTML = `<div class="einde plek-intro"><img class="groot" src="assets/${p.img}.webp" alt="">
    <h3>${p.naam}</h3><p>${LISA[k]}</p>
    <div class="knoppen"><button class="knop knop-oranje" id="plek-start">${p.klus}</button>${k === 'snel' ? `<button class="knop knop-licht" id="btn-tractor">Tractorrace${st.trRecord ? ` <span class="klein">· record ${st.trRecord}</span>` : ''}</button><button class="knop knop-licht" id="btn-leesmin">Leesminuut</button>` : ''}${k === 'tafels' ? `<button class="knop knop-licht" id="btn-race">Eierrace${st.raceRecord ? ` <span class="klein">· record ${st.raceRecord}</span>` : ''}</button>` : ''}</div></div>`;
  $('#plek-start').addEventListener('click', () => startBestelling(k));
  if (k === 'tafels') $('#btn-race').addEventListener('click', () => startRace());
  if (k === 'snel') { $('#btn-tractor').addEventListener('click', () => startTractor()); $('#btn-leesmin').addEventListener('click', () => startLeesminuut()); }
  $('#plek-start').focus();
}

/* klussenbord: elke dag een nieuwe mix, met meer aandacht voor lastige en lang niet geoefende onderdelen */
const recentVan = o => (o.hist && o.hist.length ? o.hist.reduce((a, b) => a + b, 0) / o.hist.length : null);
/* Dagmissie: 2 of 3 aandachtsgebieden (minder dan 70% goed, of nog nooit gedaan) en 1 of 2 dingen die al beter gaan. */
function maakKlussen() {
  const keys = PLEKKEN.map(p => p.k), pct = k => recentVan(ondState(k)), nooit = k => !ondState(k).tot;
  const opScore = l => l.map(k => [k, klusScore(k)]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const zwak = keys.filter(k => !nooit(k) && pct(k) != null && pct(k) < .7).sort((a, b) => pct(a) - pct(b));
  // de twee zwakste altijd; daarna wisselen lastige en nog nooit gedane dingen elkaar af
  const let3 = zwak.slice(0, 2).concat(opScore([...zwak.slice(2), ...keys.filter(nooit)])), nA = let3.length >= 3 ? 3 : 2;
  const rest = keys.filter(k => !let3.includes(k)).sort((a, b) => (pct(a) ?? .7) - (pct(b) ?? .7));
  const aandacht = let3.concat(rest).slice(0, nA), over = keys.filter(k => !aandacht.includes(k)), sterk = over.filter(k => !nooit(k) && (pct(k) ?? 0) >= .7);
  const goed = opScore(sterk).concat(over.filter(k => !sterk.includes(k)).sort((a, b) => (pct(b) ?? -1) - (pct(a) ?? -1))).slice(0, KLUS_AANTAL - nA);
  // beginnen of tussendoor even iets dat lukt, en altijd eindigen met iets dat goed gaat
  const lijst = goed.length > 1 ? [goed[0], ...aandacht, goed[1]] : [...aandacht, ...goed];
  st.klussen = { dag: vandaag(), lijst, klaar: [], beloond: false, a: aandacht };
  bewaarNu();
}
function zorgVoorKlussen() { const kb = st.klussen; if (!kb || kb.dag !== vandaag() || (!kb.a && !kb.klaar.length)) maakKlussen(); }
/* eerst de dagmissie, dan vrij oefenen. In het ouderscherm uit te zetten. */
const missieEerst = () => { if (st.vrij) return 0; zorgVoorKlussen(); return Math.max(0, st.klussen.lijst.length - st.klussen.klaar.length); };
const nogMissie = n => `${n} ${n === 1 ? 'klus' : 'klussen'}`;
function toonMissie(wat) {
  const n = missieEerst(), kb = st.klussen;
  sessie = { soort: 'plek', wacht: true }; openOefen('Eerst je dagmissie'); $('#oefen-status').innerHTML = '';
  body.innerHTML = `<div class="einde plek-intro"><h3>Nog ${nogMissie(n)}</h3><div class="klussen missie-rij">${klusPlaatjes(kb)}</div><p>${kb.klaar.length ? 'Je bent al goed op weg. ' : ''}Is je dagmissie klaar? Dan gaat ${wat} open en mag je zelf kiezen wat je doet.</p>
    <div class="knoppen"><button class="knop knop-oranje" id="missie-start">${kb.klaar.length ? 'Verder met de missie' : 'Begin de missie'}</button><button class="knop knop-licht" id="naar-veld">Naar de boerderij</button></div></div>`;
  $('#missie-start').addEventListener('click', () => startVolgendeKlus()); $('#naar-veld').addEventListener('click', () => sluitOefen()); $('#missie-start').focus();
}
const klusPlaatjes = kb => kb.lijst.map((k, i) => { const klaar = kb.klaar.includes(i); return `<div class="klus ${klaar ? 'klaar' : ''}" title="${PLEK[k].klus}"><img src="assets/${PLEK[k].img}.webp" alt="${PLEK[k].klus}"><span>${klaar ? '✓' : i + 1}</span></div>`; }).join('');
function tekenKlussen() {
  document.querySelectorAll('#plekken .plek').forEach(b => { const n = rust(b.dataset.plek); b.classList.toggle('dicht', !!n); b.setAttribute('aria-label', PLEK[b.dataset.plek].naam + (n ? `, dicht. Doe eerst nog ${dingen(n)}` : '')); if (n) b.dataset.nog = `nog ${n}`; else delete b.dataset.nog; });
  zorgVoorKlussen();
  const kb = st.klussen; $('#klussen').innerHTML = klusPlaatjes(kb);
  const slotje = missieEerst() > 0; $('#plekken').classList.toggle('op-slot', slotje); $('#btn-show').classList.toggle('op-slot', slotje); $('#plek-slot').hidden = !slotje;
  const alles = kb.klaar.length >= kb.lijst.length;
  $('#klus-tekst').textContent = alles ? 'Je dagmissie is klaar. Alles is open, dus kies maar wat je wilt doen.' : kb.klaar.length ? `Nog ${kb.lijst.length - kb.klaar.length} klussen. Ongeveer ${Math.max(3, (kb.lijst.length - kb.klaar.length) * 3)} minuten.` : 'Vier korte klussen, samen ongeveer 10 minuten. Daarna gaat alles open.';
  const bw = $('#bouw-regel'), bh = st.bh; bw.hidden = false; bw.classList.toggle('roept', bh.beurt > 0);
  bw.innerHTML = `<img src="assets/bh_dak_${BOOMHUT.kleuren[bh.dak]}.webp" alt=""><span>${bh.beurt ? 'Je bouwbeurt is klaar. Ga naar de boomhut.' : bh.dag === dagNr() ? 'Vandaag gebouwd. Morgen mag je weer.' : 'Na je eerste klus mag je bouwen aan de boomhut.'}</span>`;
  if (!bhOver(bh)) bw.innerHTML = `<img src="assets/vj_${vjVol() ? 'worm' : 'schep'}.webp" alt=""><span>${st.vj.dag === dagNr() ? 'Vandaag kreeg je een extra worm. Morgen weer.' : 'Na je eerste klus krijg je een extra worm voor de vijver.'}</span>`;
  const b = $('#btn-klus'); b.textContent = alles ? 'Klaar' : kb.klaar.length ? 'Verder' : 'Begin'; b.disabled = alles;
}
function startVolgendeKlus() {
  zorgVoorKlussen();
  const kb = st.klussen; const i = kb.lijst.findIndex((_, j) => !kb.klaar.includes(j));
  if (i < 0) return;
  startBestelling(kb.lijst[i], { i, nr: i + 1 });
}
/* AFWISSELEN: na 5 rondes op dezelfde plek eerst 3 verschillende andere dingen.
   Andere plekken tussendoor zetten de teller pas op nul als het er 3 verschillende waren. Letters nooit veranderen. */
const AF = { rondes: 5, anders: 3, letter: { tafels: 't', getallen: 'g', geld: 'e', tijd: 'k', meten: 'm', meetkunde: 'b', spelling: 's', woorden: 'w', lezen: 'l', snel: 'r', show: 'x' } };
function leesAf(t) { t = String(t || ''); return { uit: t[0] === '-', h: t.replace(/[^a-z]/g, '').slice(-60) }; }
function telAf(h, k) {
  const l = AF.letter[k]; let n = 0, sinds = null, ander = new Set();
  for (let i = h.length - 1; i >= 0; i--) {
    if (h[i] !== l) { ander.add(h[i]); continue; }
    if (!sinds) sinds = ander; if (ander.size >= AF.anders) break;
    n++; ander = new Set();
  }
  return { n, sinds: sinds || ander };
}
function rustIn(a, k) { if (a.uit || k === 'show' || !AF.letter[k]) return 0; const { n, sinds } = telAf(a.h, k); return n >= AF.rondes ? Math.max(0, AF.anders - sinds.size) : 0; } // hoeveel andere dingen nog
const rust = k => rustIn(st.af, k);
const dingen = n => `${n} ${n === 1 ? 'ander ding' : 'andere dingen'}`;
/* een ronde is klaar: tel hem en vertel wat dat betekent */
function telRonde() {
  if (!sessie || sessie.geteld) return ''; sessie.geteld = true;
  const k = sessie.soort === 'show' ? 'show' : sessie.soort === 'bestelling' ? sessie.ond : sessie.soort === 'race' ? 'tafels' : 'snel';
  if (rust(k)) return ''; // de klus van vandaag op een plek die rust: telt niet mee
  const dicht = PLEKKEN.filter(p => rust(p.k)); st.af.h = (st.af.h + AF.letter[k]).slice(-60);
  const open = dicht.filter(p => !rust(p.k)); let t = open.length ? `<p><b>${open.map(p => p.naam).join(' en ')}</b> ${open.length > 1 ? 'zijn' : 'is'} weer open.</p>` : '';
  if (k === 'show' || st.af.uit) return t;
  const over = AF.rondes - telAf(st.af.h, k).n;
  if (over <= 0) t += `<p>Je hebt hier ${AF.rondes} keer geoefend. Tijd voor iets anders.</p>`; else if (over <= 2) t += `<p class="klein">Nog ${over} keer, dan ga je eerst iets anders doen.</p>`;
  return t;
}
const nogKnop = (k, id) => `<button class="knop knop-oranje" id="${id}">${rust(k) ? 'Kies iets anders' : 'Nog een keer'}</button>`;
function klusScore(k) {
  const o = ondState(k), recent = o.hist && o.hist.length ? o.hist.reduce((a, b) => a + b, 0) / o.hist.length : 0.6, dagen = o.laatst ? Math.min(7, dagNr() - o.laatst) : 5;
  return (1 - recent) * 2 + dagen * .4 + Math.random() * 1.2;
}
/* plekken die nu goed zijn om te doen: niet dicht, niet net gedaan, het liefst wat lang geleden of lastig is */
function andereDingen(niet = [], n = 3) {
  const laatst = st.af.h.slice(-3);
  return PLEKKEN.filter(p => !rust(p.k) && !niet.includes(p.k)).map(p => [p, klusScore(p.k) - (laatst.includes(AF.letter[p.k]) ? 3 : 0)]).sort((a, b) => b[1] - a[1]).slice(0, n).map(x => x[0]);
}
function toonRust(k) {
  const p = PLEK[k], over = rust(k), gedaan = PLEKKEN.filter(x => telAf(st.af.h, k).sinds.has(AF.letter[x.k])).map(x => x.k);
  sessie = { soort: 'plek', ond: k, wacht: true }; openOefen('Even iets anders'); $('#oefen-status').innerHTML = '';
  body.innerHTML = `<div class="einde plek-intro"><h3>${p.naam} is even dicht</h3><p>Je hebt hier goed geoefend. Doe eerst nog <b>${dingen(over)}</b>. Dan gaat het weer open.</p>
    <div class="af-keuze">${andereDingen(gedaan).map(x => `<button class="plek" data-ander="${x.k}"><img src="assets/${x.img}.webp" alt=""><span class="plek-naam">${x.klus}</span><span class="plek-kort">${x.kort}</span></button>`).join('')}</div>
    <div class="knoppen"><button class="knop knop-licht" id="naar-veld">Naar de boerderij</button></div></div>`;
  body.querySelectorAll('[data-ander]').forEach(b => b.addEventListener('click', () => startBestelling(b.dataset.ander)));
  $('#naar-veld').addEventListener('click', () => sluitOefen());
}
function energieTip(begin) {
  if (missieEerst()) return lisa(`${begin} Verdien nieuwe energie met je dagmissie.`, [['Doe mee', () => startVolgendeKlus(), 'knop-oranje']]);
  const [p] = andereDingen([], 1);
  lisa(`${begin} Verdien nieuwe energie met: ${p.klus}.`, [['Doe mee', () => startBestelling(p.k), 'knop-oranje']]);
}

function eindeKlus() {
  const kb = st.klussen, i = sessie.klus.i;
  if (!kb.klaar.includes(i)) kb.klaar.push(i);
  const alles = kb.klaar.length >= kb.lijst.length;
  const beurt = geefBouwbeurt(), vjBeurt = geefVijverbeurt();
  let beloning = '';
  if (alles && !kb.beloond) {
    kb.beloond = true; st.munten += 10; zetOpVeld({ t: 'kist' }, 24); zetOpVeld({ t: 'kist' }, 24);
    beloning = '<p>Boerin Lisa geeft je <b>10 munten</b> en <b>twee voorraadkisten</b> voor al het werk van vandaag.</p>';
  }
  tekenAlles();
  const vrij = sessie.mistVrij || [];
  body.innerHTML = `<div class="einde"><img class="groot" src="assets/${alles ? 'kist' : PLEK[sessie.ond].img}.webp" alt="">
    <h3>${alles ? 'Je dagmissie is klaar!' : 'Klus klaar!'}</h3>
    <p>Je verdiende <b>${sessie.energie} energie</b>.${alles ? '' : ` Nog ${kb.lijst.length - kb.klaar.length} ${kb.lijst.length - kb.klaar.length === 1 ? 'klus' : 'klussen'} te gaan.`}</p>
    ${beurt ? '<p>Je hebt een <b>bouwbeurt</b> verdiend voor je boomhut.</p>' : ''}${vjBeurt ? '<p>Voor de vijver krijg je een extra <b>schep</b> en <b>worm</b>.</p>' : ''}${sfOpen() && gasten() < SCHUUR.gasten.length ? `<p>Nog ${totGast()} goede antwoorden, dan komt er een nieuwe gast op het schuurfeest.</p>` : ''}${beloning}${vrij.length ? '<p>En kijk: er is mist opgetrokken!</p>' : ''}
    <div class="knoppen">${alles ? '' : '<button class="knop knop-oranje" id="klus-verder">Volgende klus</button>'}${st.bh.beurt ? '<button class="knop knop-licht" id="naar-hut">Bouw aan de boomhut</button>' : '<button class="knop knop-licht" id="naar-vijver">Naar de vijver</button>'}<button class="knop knop-groen" id="naar-veld">Naar de boerderij</button></div></div>`;
  $('#oefen-status').innerHTML = '';
  const hut = $('#naar-hut'); if (hut) hut.addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); openBoomhut(); });
  const vj = $('#naar-vijver'); if (vj) vj.addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); openVijver(); });
  if (!alles) $('#klus-verder').addEventListener('click', () => startVolgendeKlus());
  $('#naar-veld').addEventListener('click', () => { sluitOefen(); toonMistWeg(vrij); if (alles) lisa('Super gedaan. Je dagmissie is klaar. Nu is alles open. Kies maar wat je leuk vindt.'); });
  (alles ? $('#naar-veld') : $('#klus-verder')).focus();
  bewaarNu();
}
$('#btn-klus').addEventListener('click', () => startVolgendeKlus());

/* ---------- start ---------- */
const resetGedaan = {};
function start() {
  const q = new URLSearchParams(location.search);
  if (q.has('reset') && !resetGedaan[SID]) { resetGedaan[SID] = 1; wisOpslag(SID); }
  maakKopie(SID);
  const s = laad();
  vreemd = {};
  if (s && !s.nieuw) {
    Object.keys(s).forEach(k => { if (!BEKEND.includes(k)) vreemd[k] = s[k]; });
    st.bh = leesBh(s.bh); st.vj = leesVj(s.vj); st.sf = leesSf(s.sf); st.gi = MV_GITAAR.leesGi(s.gi); st.sp = MV_TOCHT.leesSp(s.sp); st.rv = MV_RIVIER.lees(s.rv); st.dp = MV_DORP.lees(s.dp); st.kr = leesKr(s.kr); st.af = leesAf(s.af);
    st.gr = grUit(s, SID);
    st.energie = s.e; st.munten = s.m; st.hout = s.h; st.steen = s.s;
    st.veld = s.b.split(',').map(decodeer); while (st.veld.length < N) st.veld.push(null);
    st.mist = s.mi.split('').map(x => x === '1');
    leesLand(s.la);
    String(s.gb || '').split('_').forEach((x, i) => { if (!x || !st.geb[i]) return; const [h, p, v] = x.split('.'); st.geb[i] = { heel: +h ? 1 : 0, p: GEBOUWEN[i].recepten[+p] ? +p : -1, v: +v || 0 }; });
    st.orders = s.o || []; st.groeiTotaal = s.gt || 0; st.tafels = Object.assign(st.tafels, s.n || {});
    st.raceRecord = s.rr || 0; st.introGezien = !!s.i; st.ordersKlaar = s.k || 0;
    if (s.od) REKEN_KEYS.forEach(k => {
      const x = s.od[k]; if (!x) { st.ond[k].niv = st.ond[k].start = SPELERS[SID].start; return; } // later toegevoegd onderdeel: begin op het eigen startniveau
      if (!Array.isArray(x)) { st.ond[k] = Object.assign(nieuwOnd(), x); return; }
      const o = nieuwOnd();
      [o.niv, , o.reeks, o.start, o.laatst, o.goed, o.tot] = x;
      o.hist = [...String(x[1] || '')].map(Number);
      if (x[7]) o.flitsMs = x[7];
      String(x[8] || '').split('|').filter(Boolean).forEach(f => { const [a, b] = f.split(':'); o.fouten[a] = +b; });
      st.ond[k] = o;
    });
    st.klussen = s.kb || null; st.vrij = !!s.vrij; st.trRecord = s.tr || 0; if (s.lm) st.lm = Object.assign(st.lm, s.lm);
    if (s.lh) ['ruim', 'voorlees', 'flits'].forEach((x, i) => { st.lh[x] = s.lh[i] === '1'; });
    else zetLeeshulp(SPELERS[SID].leeshulp);
    st.hw = leesHw(s.hw); st.hk = s.hk || 0; st.hks = s.hks || 0;
    st.nw = MV_NIEUW.lees(s.nw); st.tl = String(s.tl || '').split('.').filter(Boolean).map(Number);
    st.boek = s.bk || ''; st.mvNr = s.mv || 1;
    st.dg = {}; String(s.dg || '').split('.').filter(Boolean).forEach(x => { const [d, sec] = x.split('-'); st.dg[d] = +sec; });
    st.show = String(s.sh || '').split('.').filter(Boolean).map(x => x.split('-').map(Number));
  } else {
    beginVeld();
    const sn = SPELERS[SID].start;
    [st.tafels, ...Object.values(st.ond)].forEach(o => { o.niv = sn; o.start = sn; });
    zetLeeshulp(SPELERS[SID].leeshulp);
    if (s && s.nieuw) { // vooraf in het ouderscherm ingesteld
      if (s.n) st.tafels.niv = st.tafels.start = s.n.niv;
      Object.entries(s.od || {}).forEach(([k, x]) => { if (st.ond[k] && Array.isArray(x)) { st.ond[k].niv = x[0]; st.ond[k].start = x[3]; } });
      if (s.lh) ['ruim', 'voorlees', 'flits'].forEach((x, i) => { st.lh[x] = s.lh[i] === '1'; });
    }
  }
  pasLeeshulpToe();
  // testmogelijkheid: ?niveau=M7 (komt later in het ouderscherm)
  const nq = (q.get('niveau') || '').toUpperCase();
  const nn = NIV_LIJST.find(i => NIVEAUS[i] === nq);
  if (nn != null) [st.tafels, ...Object.values(st.ond)].forEach(o => { o.niv = nn; o.start = o.niv; o.hist = []; });
  $('#spelernaam').textContent = SPELER;
  if (st.vj.basis == null) { st.vj = leesVj(''); st.vj.basis = goedTotaal() - VIJVER.start * VIJVER.per; } // iedereen begint met 3 scheppen en 3 wormen
  geefVijverbeurt(); geefBouwbeurt(); // ook als de eerste klus van vandaag al klaar was
  bouwVeld(); tekenPlekken(); tekenAlles();
  if (!st.introGezien) speelIntro(0); else lisa(`Welkom terug, ${SPELER}! ${standaardTip()}`);
  geladen = true; bewaarNu(); tekenCodeTip();
}

/* testhaak */
window.render_game_to_text = () => JSON.stringify({
  energie: st.energie, munten: st.munten, hout: st.hout, steen: st.steen, niveauTafels: NIVEAUS[st.tafels.niv], niveaus: Object.fromEntries(PLEKKEN.map(p => [p.k, NIVEAUS[ondState(p.k).niv]])), klussen: st.klussen, afwisselen: st.af, sessieOnd: sessie && sessie.ond,
  land: st.land, landen: st.velden.length, goedTotaal: goedTotaal(), landGoed: st.landGoed, gebouwen: st.geb, boomhut: st.bh, tocht: Object.assign({ nu: MV_TOCHT.toestand() }, st.sp), gitaar: Object.assign(MV_GITAAR.toestand(), st.gi), schuur: Object.assign({ gasten: gasten(), speelt: !!band }, st.sf), rivier: Object.assign({ nu: MV_RIVIER.toestand() }, st.rv), vijver: Object.assign({ scheppen: scheppen(), wormen: wormen(), hengel }, st.vj),
  veld: st.veld.map((d, i) => st.mist[i] ? '~' : d ? codeer(d) : '.'), orders: st.orders, groei: st.groeiTotaal,
  vraag: sessie && sessie.vraag ? { som: sessie.vraag.som, tekst: sessie.vraag.tekst, ant: sessie.vraag.ant, antTekst: antTekst(sessie.vraag), keuzes: sessie.vraag.keuzes, soort: sessie.vraag.soort, invoer: sessie.vraag.invoer, flits: sessie.vraag.flits, leestekst: !!sessie.vraag.leestekst } : null, sessieSoort: sessie && sessie.soort, stem: stemKan(), trRecord: st.trRecord, lm: st.lm,
});

/* Vraag de browser om de gegevens niet zomaar op te ruimen */
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e) {}
/* Terug in dit tabblad terwijl in een ander tabblad verder is gespeeld: laad de nieuwste stand */
document.addEventListener('visibilitychange', () => {
  if (!geladen) return;
  const s = leesOpslag(SID), nieuwer = s && (s.ts || 0) > (laatsteTs[SID] || 0);
  if (document.visibilityState === 'hidden') { if (!nieuwer) bewaarNu(); return; }
  if (nieuwer && !sessie && oefen.hidden) herlaadSpeler();
});
kiesSpeler();
})();
