/* Het dorp: huizen van de buren opknappen, in drie stappen. Elke stap laat een stukje van een verhaal zien.
   Volgorde van HUIZEN, stappen en kleuren nooit veranderen (staat zo in de opslag), alleen achteraan aanvullen. */
(() => {
'use strict';
const KLEUREN = { rood: '#f2392c', blauw: '#3d8fe6', groen: '#4aa83c', geel: '#ffd23f', paars: '#9b5fd0', roze: '#ee2fa8' };
const HUIZEN = [
  { k: 'h0', wie: 'Fatma', naam: 'Buurvrouw Fatma', kop: 'dp_fatma', op: [25, 98, 22], // op de kaart: midden, onderkant en breedte in procenten
    stappen: [
      { k: 'dak', naam: 'het dak', verf: 'Dak', munten: 40, hout: 5, goed: 15, kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
        titel: 'De doos op de balk', verhaal: 'Dank je wel. Nu regent het niet meer op mijn bed. Kijk eens wat er onder het oude dak lag: een blikken doos. Er zit een lantaarn in, helemaal zwart van het stof. Ik weet nog goed van wie die was. Maar dat vertel ik pas als mijn muren weer heel zijn.' },
      { k: 'gevel', naam: 'de muren en de ramen', verf: 'Deur', munten: 50, steen: 5, goed: 25, kleuren: ['blauw', 'rood', 'groen', 'geel', 'paars'],
        titel: 'Licht bij elke deur', verhaal: 'Die lantaarn is van mij. Hij hing vroeger naast mijn deur. Bij elk huis in het dorp hing er een. In elke lantaarn zat een steen die licht gaf. Zolang ze brandden, bleef de mist buiten het dorp. Maar mijn lantaarn is leeg. De steen is weg, en dat komt door mij.' },
      { k: 'tuin', naam: 'de tuin', verf: 'Tuin', munten: 40, hout: 4, goed: 25, kleuren: ['roze', 'rood', 'geel', 'blauw', 'paars'],
        titel: 'Het geheim van Fatma', verhaal: 'Het was een koude winter. Het eten was op en de kinderen in het dorp hadden honger. Toen ruilde ik mijn rode steen voor een kar vol meel. Iedereen kon weer eten. Maar mijn lantaarn ging uit, en de eerste mist kroop het dorp in. Ik heb het nooit durven vertellen. Alleen bakker Mees weet ervan. Hij heeft ook een geheim.' },
    ] },
  { k: 'h1', wie: 'Mees', naam: 'Bakker Mees', op: [77.5, 97, 25] },
  { k: 'h2', wie: 'Sjors', naam: 'Opa Sjors', op: [50, 47, 12.5] },
  { k: 'h3', wie: 'Noor', naam: 'Juf Noor', op: [28, 55, 15] },
  { k: 'h4', wie: 'Jip', naam: 'Molenaar Jip', op: [79, 57, 16.5] },
];
const KOOP = 4; // munten voor één hout of steen
let C = null;
const huisNieuw = () => ({ n: 0, kl: [0, 0, 0] });
/* opslag: goede antwoorden bij de vorige stap . laatste bouwdag . per huis 4 cijfers: stappen klaar en drie kleuren */
function lees(t) {
  const x = String(t || '').split('.'), h = (x[2] || '').split('_');
  return { b: x[0] && isFinite(+x[0]) ? +x[0] : null, d: +x[1] || 0, h: HUIZEN.map((H, i) => { const c = [...(h[i] || '')].map(Number), s = H.stappen || []; return { n: Math.min(3, c[0] || 0), kl: [0, 1, 2].map(j => (!s[j] || s[j].kleuren[c[j + 1]] ? c[j + 1] || 0 : 0)) }; }) };
}
function tekst(d) { return d.b === null ? '' : [d.b, d.d, d.h.map(h => [h.n, ...h.kl].join('')).join('_').replace(/(_0000)+$/, '')].join('.'); }

const stap = (d, i) => (HUIZEN[i].stappen || [])[d.h[i].n];
const goedNu = d => (d.b === null ? 0 : Math.max(0, C.goed() - d.b));
const vandaagAl = d => d.d === C.dag();
function genoeg(d, i) { const s = stap(d, i), v = C.voorraad(); return !!s && goedNu(d) >= s.goed && v.munten >= s.munten && v.hout >= (s.hout || 0) && v.steen >= (s.steen || 0); }
const kan = (d, i = 0) => genoeg(d, i) && !vandaagAl(d);
const klaar = (d, i) => !!HUIZEN[i].stappen && d.h[i].n >= HUIZEN[i].stappen.length;

/* ---------- tekenen ---------- */
function huis(d, i, nieuw = '') {
  const H = HUIZEN[i], h = d.h[i], lagen = (H.stappen || []).map((s, j) => ((j < h.n || (s.k === 'tuin' && h.n > 1)) && h.kl[j] ? `<img src="assets/dp_${H.k}_${s.k}_${s.kleuren[h.kl[j]]}.webp" alt="" draggable="false">` : '')).join('');
  return `<span class="dp-huis ${nieuw ? 'nieuw' : ''}"><img src="assets/dp_${H.k}_${H.stappen ? h.n : 0}.webp" alt="" draggable="false">${lagen}</span>`;
}
function kaart(d, groot) {
  const t = groot ? 'button' : 'span', volg = HUIZEN.map((_, i) => i).sort((a, b) => HUIZEN[a].op[1] - HUIZEN[b].op[1]);
  return `<${groot ? 'div' : 'span'} class="dp-kaart ${groot ? 'groot' : ''}"><img class="dp-land" src="assets/dp_kaart.webp" alt="" draggable="false">${groot ? '<button class="dp-toren" data-toren aria-label="De vuurtoren"></button>' : ''}${volg.map(i => {
    const H = HUIZEN[i], [x, y, w] = H.op;
    return `<${t} ${groot ? `data-huis="${i}" aria-label="Het huis van ${H.naam}"` : ''} class="dp-plek ${H.stappen ? '' : 'mist'} ${groot && kan(d, i) ? 'roept' : ''}" style="left:${x}%;bottom:${100 - y}%;width:${w}%">${huis(d, i)}${groot ? `<b class="dp-bord">${H.wie}</b>` : ''}</${t}>`;
  }).join('')}<i class="dp-mist"></i></${groot ? 'div' : 'span'}>`;
}
const voor = () => (C.voorlees() ? '<button class="knop knop-klein knop-licht dp-voor" data-voor>&#128264; Lees voor</button>' : '');
const koppelVoor = t => { const b = C.body.querySelector('[data-voor]'); if (b) b.addEventListener('click', () => C.spreek(t)); };
const op = (s, f) => C.body.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));

/* ---------- schermen ---------- */
function open(bericht = '') {
  if (C.bezig()) return; const d = C.dp(); C.openOefen('Het dorp'); C.munten();
  if (d.b === null) { d.b = C.goed(); C.bewaar(); } // vanaf nu tellen zijn goede antwoorden mee
  const t = bericht || (klaar(d, 0) ? 'Het huis van buurvrouw Fatma is klaar. De andere huizen liggen nog in de mist.' : d.h[0].n ? 'Tik op het huis van buurvrouw Fatma en bouw verder.' : 'Dit dorp ligt al jaren in de mist. Niemand weet meer waarom. Buurvrouw Fatma weet er iets van. Tik op haar huis.');
  C.body.innerHTML = `<div class="dp">${kaart(d, true)}<div class="dp-zeg" aria-live="polite">${voor()}<p>${t}</p></div></div>`; C.body.scrollTop = 0; koppelVoor(t);
  const zeg = x => { const e = C.body.querySelector('.dp-zeg'); e.innerHTML = `${voor()}<p>${x}</p>`; koppelVoor(x); };
  op('[data-huis]', b => { const i = +b.dataset.huis, H = HUIZEN[i]; C.geluid.plop(); if (H.stappen) return bij(i); zeg(`Hier woont ${H.naam.toLowerCase().replace(H.wie.toLowerCase(), H.wie)}. Zijn huis ligt nog diep in de mist.${klaar(d, 0) ? '' : ' Help eerst buurvrouw Fatma.'}`.replace('Zijn huis', H.wie === 'Noor' ? 'Haar huis' : 'Zijn huis')); });
  op('[data-toren]', () => { C.geluid.plop(); zeg('De oude vuurtoren is donker. Zijn licht is al heel lang uit.'); });
}
function bij(i, nieuw = -1) {
  const d = C.dp(), H = HUIZEN[i], h = d.h[i], s = stap(d, i), v = C.voorraad(); C.openOefen(`Het huis van ${H.wie}`); C.munten();
  const eis = s && [C.eis('energie', goedNu(d), s.goed, 'goede antwoorden'), C.eis('munt1', v.munten, s.munten, 'munten'), s.hout ? C.eis('hout', v.hout, s.hout, 'hout') : '', s.steen ? C.eis('steen', v.steen, s.steen, 'steen') : ''].join('');
  // rotsen en stronken raken op: wat hij mist, kan hij hier kopen
  const mist = s && !vandaagAl(d) ? (v.hout < (s.hout || 0) ? 'hout' : v.steen < (s.steen || 0) ? 'steen' : '') : '', koop = mist ? `<button class="knop knop-klein knop-licht dp-koop" data-koop="${mist}" ${v.munten >= KOOP ? '' : 'disabled'}>Koop 1 ${mist} voor ${KOOP} munten</button>` : '';
  const uit = !s ? '' : vandaagAl(d) ? 'Vandaag heb je hier al gebouwd. Morgen kun je weer verder.' : `Goede antwoorden tellen op elke plek van de boerderij. ${s.steen ? 'Steen krijg je van rotsen.' : 'Hout krijg je van boomstronken.'}`;
  const bouw = s ? `<h3>Maak ${s.naam}</h3><p class="klein bh-stap">Stap ${h.n + 1} van ${H.stappen.length}</p>${eis}${koop}<button class="knop knop-oranje" id="dp-bouw" ${kan(d, i) ? '' : 'disabled'}>Maak</button><p class="klein">${uit}</p>` : '<h3>Het huis is klaar</h3><p>De kleuren mag je blijven veranderen.</p>';
  const verf = H.stappen.map((x, j) => (j < h.n ? `<div class="bh-verf"><span>${x.verf}</span><div>${x.kleuren.map((k, q) => `<button class="bh-kleur" style="background:${KLEUREN[k]}" data-verf="${j}" data-kl="${q}" aria-label="${x.verf} ${k}" aria-pressed="${h.kl[j] === q}"></button>`).join('')}</div></div>` : '')).join('');
  const lees = H.stappen.slice(0, h.n).map((x, j) => `<button class="knop knop-klein knop-licht" data-lees="${j}">${j + 1}. ${x.titel}</button>`).join('');
  C.body.innerHTML = `<div class="bh-scherm dp-bij"><div class="bh-links dp-tuin">${huis(d, i, nieuw >= 0 ? 'ja' : '')}</div><div class="bh-rechts">${bouw}${verf ? `<div class="bh-verven">${verf}</div>` : ''}</div></div>
    ${lees ? `<div class="dp-lezen"><h3>Wat ${H.wie} vertelt</h3><div>${lees}</div></div>` : ''}<button class="knop knop-licht dp-terug" data-terug>Terug naar het dorp</button>`;
  op('[data-terug]', () => open()); op('[data-lees]', b => verhaal(i, +b.dataset.lees));
  op('[data-verf]', b => { h.kl[+b.dataset.verf] = +b.dataset.kl; C.geluid.plop(); C.bewaar(); const y = C.body.scrollTop; bij(i); C.body.scrollTop = y; const f = C.body.querySelector(`[data-verf="${b.dataset.verf}"][data-kl="${b.dataset.kl}"]`); if (f) f.focus({ preventScroll: true }); });
  op('[data-koop]', b => { if (C.voorraad().munten < KOOP) return; const w = b.dataset.koop; C.betaal(KOOP, w === 'hout' ? -1 : 0, w === 'steen' ? -1 : 0); C.geluid.munt(); C.bewaar(); const y = C.body.scrollTop; bij(i); C.body.scrollTop = y; });
  op('#dp-bouw', () => {
    const w = C.dp(); if (!kan(w, i)) return; const n = w.h[i].n;
    C.betaal(s.munten, s.hout || 0, s.steen || 0); w.h[i].n++; w.b = C.goed(); w.d = C.dag(); C.bewaar(); C.geluid.kist(); verhaal(i, n, true);
  });
}
function verhaal(i, j, nieuw) {
  const d = C.dp(), H = HUIZEN[i], s = H.stappen[j]; C.openOefen(`Het huis van ${H.wie}`);
  C.body.innerHTML = `<div class="dp-verhaal">${nieuw ? `<div class="dp-tuin dp-klein">${huis(d, i, 'ja')}</div>` : ''}<div class="dp-praat"><img src="assets/${H.kop}.webp" alt="${H.naam}"><div class="dp-ballon"><h3>${s.titel}</h3>${voor()}${s.verhaal.split('. ').reduce((a, z, q) => { const p = Math.floor(q / 3); a[p] = (a[p] ? a[p] + '. ' : '') + z; return a; }, []).map((p, q, l) => `<p>${p}${q < l.length - 1 ? '.' : ''}</p>`).join('')}</div></div><button class="knop knop-oranje" data-door>${nieuw ? 'Kies een kleur' : 'Terug naar het huis'}</button></div>`;
  C.body.scrollTop = 0; koppelVoor(`${s.titel}. ${s.verhaal}`); op('[data-door]', () => bij(i, nieuw ? j : -1));
}

/* ---------- op de boerderij en in het ouderscherm ---------- */
function kaartje(d) {
  const s = stap(d, 0), t = d.b === null ? 'Er ligt een dorp in de mist' : !s ? 'Het huis van Fatma is klaar' : kan(d) ? `Maak ${s.naam} van Fatma` : vandaagAl(d) ? 'Morgen kun je verder bouwen' : `Huis van Fatma: ${d.h[0].n} van 3 klaar`;
  return { roept: d.b === null || kan(d), html: `${kaart(d, false)}<span class="bh-tekst"><span class="plek-naam">Het dorp</span><span class="geb-stand">${t}</span></span>` };
}
function ouderTekst(t, naam) {
  const d = lees(t), H = HUIZEN[0], s = H.stappen[d.h[0].n], eis = s && [`${s.goed} goede antwoorden sinds de vorige stap`, `${s.munten} munten`, s.hout ? `${s.hout} hout` : '', s.steen ? `${s.steen} steen` : ''].filter(Boolean).join(', ');
  return `<p>${d.b === null ? `${naam} is nog niet in het dorp geweest.` : `Het huis van Fatma: <b>${d.h[0].n} van de ${H.stappen.length}</b> stappen klaar.`}${s ? ` De volgende stap is ${s.naam}. Nodig: ${eis}.` : ''}</p><p class="klein">Hij kan hooguit één stap per dag bouwen. Na elke stap leest hij een kort stukje verhaal. Daar horen geen vragen bij. De andere vier huizen komen later.</p>`;
}
window.MV_DORP = { lees, tekst, kaartje, ouderTekst, zet: c => { C = c; }, open, kan: d => kan(d), stapNaam: d => (stap(d, 0) || {}).naam, HUIZEN };
})();
