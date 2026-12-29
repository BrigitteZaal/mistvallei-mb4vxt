/* Het dorp: huizen van de buren opknappen, in drie stappen. Elke stap laat een stukje van een verhaal zien.
   De huizen gaan op volgorde: pas als het ene klaar is, trekt de mist bij het volgende weg. wens = wat die buur bestelt als zijn huis klaar is.
   Volgorde van HUIZEN, stappen en kleuren nooit veranderen (staat zo in de opslag), alleen achteraan aanvullen. */
(() => {
'use strict';
const KLEUREN = { rood: '#f2392c', blauw: '#3d8fe6', groen: '#4aa83c', geel: '#ffd23f', paars: '#9b5fd0', roze: '#ee2fa8' };
const HUIZEN = [
  { k: 'h0', wie: 'Fatma', naam: 'Buurvrouw Fatma', kop: 'dp_fatma', wens: ['brood', 'worteltaart'], op: [25, 98, 22], // op de kaart: midden, onderkant en breedte in procenten
    stappen: [
      { k: 'dak', naam: 'het dak', verf: 'Dak', munten: 40, hout: 5, goed: 15, kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
        titel: 'De doos op de balk', verhaal: 'Dank je wel. Nu regent het niet meer op mijn bed. Kijk eens wat er onder het oude dak lag: een blikken doos. Er zit een lantaarn in, helemaal zwart van het stof. Ik weet nog goed van wie die was. Maar dat vertel ik pas als mijn muren weer heel zijn.' },
      { k: 'gevel', naam: 'de muren en de ramen', verf: 'Deur', munten: 50, steen: 5, goed: 25, kleuren: ['blauw', 'rood', 'groen', 'geel', 'paars'],
        titel: 'Licht bij elke deur', verhaal: 'Die lantaarn is van mij. Hij hing vroeger naast mijn deur. Bij elk huis in het dorp hing er een. In elke lantaarn zat een steen die licht gaf. Zolang ze brandden, bleef de mist buiten het dorp. Maar mijn lantaarn is leeg. De steen is weg, en dat komt door mij.' },
      { k: 'tuin', naam: 'de tuin', verf: 'Tuin', munten: 40, hout: 4, goed: 25, kleuren: ['roze', 'rood', 'geel', 'blauw', 'paars'],
        titel: 'Het geheim van Fatma', verhaal: 'Het was een koude winter. Het eten was op en de kinderen in het dorp hadden honger. Toen ruilde ik mijn rode steen voor een kar vol meel. Iedereen kon weer eten. Maar mijn lantaarn ging uit, en de eerste mist kroop het dorp in. Ik heb het nooit durven vertellen. Alleen bakker Mees weet ervan. Hij heeft ook een geheim.' },
    ] },
  { k: 'h1', wie: 'Mees', naam: 'Bakker Mees', op: [77.5, 97, 25], kop: 'dp_mees', wens: ['kaas', 'schapenkaas'],
    stappen: [
      { k: 'dak', naam: 'het dak', verf: 'Dak', munten: 45, hout: 5, goed: 20, kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
        titel: 'Het zwarte schrift', verhaal: 'Wat fijn, een dak zonder gaten. Mijn deeg blijft nu droog. Onder een losse plank vond ik mijn oude schrift. Kijk, hier staat het: een kar vol meel, van Fatma. Ik wist dus waar het meel vandaan kwam. Fatma vroeg of ik mijn mond wilde houden. Dat heb ik al die jaren gedaan.' },
      { k: 'gevel', naam: 'de muren en de oven', verf: 'Deur', munten: 55, steen: 5, goed: 25, kleuren: ['blauw', 'rood', 'groen', 'geel', 'paars'],
        titel: 'De koude oven', verhaal: 'Mijn oven doet het weer. Voel je hoe warm het hier is? Die winter was hij ijskoud. We hadden wel meel, maar geen hout meer. De sneeuw lag tot aan de ramen. Van meel alleen kun je geen brood eten. Ik moest iets bedenken, en snel ook.' },
      { k: 'tuin', naam: 'de tuin', verf: 'Tuin', munten: 45, hout: 4, goed: 25, kleuren: ['roze', 'rood', 'geel', 'blauw', 'paars'],
        titel: 'Het geheim van Mees', verhaal: 'In mijn lantaarn zat een groene steen. Ik gaf hem weg voor een slee vol hout. Die nacht bakte ik honderd broden. Maar mijn lamp ging uit en de mist kwam tot aan de put. Ik dacht dat niemand het zag. Toch stond er iemand op een balkon te kijken. Het was opa Sjors.' },
    ] },
  { k: 'h2', wie: 'Sjors', naam: 'Opa Sjors', op: [50, 47, 12.5], kop: 'dp_sjors', wens: ['brood', 'kaas'],
    stappen: [
      { k: 'dak', naam: 'het dak', verf: 'Dak', munten: 50, hout: 5, goed: 20, kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
        titel: 'De kijker op zolder', verhaal: 'Dank je, matroos. Op zolder lag mijn oude kijker nog. Vroeger zorgde ik voor het licht in de vuurtoren. Vanaf mijn balkon zag ik alles. Ik zag eerst de lamp van Fatma uitgaan. Daarna die van Mees. Ik heb er niets van gezegd. Want kort daarna ging ook mijn eigen lamp uit.' },
      { k: 'gevel', naam: 'de muren en het balkon', verf: 'Deur', munten: 60, steen: 5, goed: 25, kleuren: ['blauw', 'rood', 'groen', 'geel', 'paars'],
        titel: 'Een baby met koorts', verhaal: 'Op dit balkon hoorde ik die nacht iemand roepen. Het kwam van de molen. Daar lag een baby met hoge koorts. In het dorp was geen dokter. Die woonde aan de overkant van het water. Het stormde en het was donker. Toch pakte ik mijn boot.' },
      { k: 'tuin', naam: 'de tuin', verf: 'Tuin', munten: 50, hout: 4, goed: 25, kleuren: ['roze', 'rood', 'geel', 'blauw', 'paars'],
        titel: 'Het geheim van Sjors', verhaal: 'De dokter had een drankje, maar dat was heel duur. Ik gaf hem de blauwe steen uit mijn lantaarn. De baby werd weer beter. Hij is nu groot en sterk, en hij draagt zakken meel. Ja, het was Jip. Hij weet het zelf niet. Vraag juf Noor eens wat zij die winter deed.' },
    ] },
  { k: 'h3', wie: 'Noor', naam: 'Juf Noor', op: [28, 55, 15], kop: 'dp_noor', wens: ['worteltaart', 'brood'],
    stappen: [
      { k: 'dak', naam: 'het dak', verf: 'Dak', munten: 55, hout: 5, goed: 20, kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
        titel: 'De stille bel', verhaal: 'Hoor je dat? De bel doet het weer. In die koude winter bleef hij stil. Er was geen les, want het was thuis te koud voor de kinderen. Daarom mochten ze allemaal in de school slapen. Ik was toen nog maar net juf. Twaalf kinderen lagen dicht bij elkaar op de grond.' },
      { k: 'gevel', naam: 'de muren en de klas', verf: 'Deur', munten: 65, steen: 5, goed: 25, kleuren: ['blauw', 'rood', 'groen', 'geel', 'paars'],
        titel: 'De tekening in de muur', verhaal: 'Achter een losse steen zat een tekening. Een kind heeft hem die winter gemaakt. Je ziet vijf huizen met vijf lantaarns. Bij drie huizen is de lamp zwart gekleurd. Dat kind had het dus gezien. Ik zag die tekening en ik schrok. De derde zwarte lamp was namelijk die van mij.' },
      { k: 'tuin', naam: 'de tuin', verf: 'Tuin', munten: 55, hout: 4, goed: 25, kleuren: ['roze', 'rood', 'geel', 'blauw', 'paars'],
        titel: 'Het geheim van Noor', verhaal: 'De kinderen rilden van de kou. Ik gaf mijn rode steen weg voor twaalf warme dekens. Ik dacht dat de mist door mij kwam. Maar nu hoor ik van jou dat Fatma, Mees en Sjors hetzelfde deden. Wij hadden dus allemaal hetzelfde geheim. Er is nog één huis over. Wie woonde daar toen?' },
    ] },
  { k: 'h4', wie: 'Jip', naam: 'Molenaar Jip', op: [79, 57, 16.5], kop: 'dp_jip', wens: ['worteltaart', 'schapenkaas'],
    stappen: [
      { k: 'dak', naam: 'het dak', verf: 'Dak', munten: 60, hout: 5, goed: 20, kleuren: ['rood', 'blauw', 'groen', 'geel', 'paars'],
        titel: 'Een brief onder het dak', verhaal: 'Kijk nou, er zat een brief tussen de balken. Hij is van mijn opa, de oude molenaar. Voor Jip, als hij groot is, staat erop. Ik wist niet dat hij bestond. Mijn handen trillen ervan. Help je me eerst met de muren? Dan lezen we hem daarna samen.' },
      { k: 'gevel', naam: 'de muren en het waterrad', verf: 'Deur', munten: 70, steen: 5, goed: 25, kleuren: ['blauw', 'rood', 'groen', 'geel', 'paars'],
        titel: 'Het laatste licht', verhaal: 'Opa schrijft over de winter dat ik een baby was. Ik was ziek en Sjors voer weg om hulp te halen. Er brandde nog één lantaarn in het dorp, die van opa. Alle andere waren donker. De mist hing al boven zee. Hoe moest Sjors ooit de weg terug vinden?' },
      { k: 'tuin', naam: 'de tuin', verf: 'Tuin', munten: 60, hout: 4, goed: 25, kleuren: ['roze', 'rood', 'geel', 'blauw', 'paars'],
        titel: 'Het geheim van de molen', verhaal: 'Opa bracht zijn groene steen naar de vuurtoren. Het licht scheen over zee en Sjors kwam veilig thuis. Toen brak de steen, en de mist nam het hele dorp mee. Nu weet ik het. Niemand deed iets fout. Iedereen gaf zijn licht weg om een ander te helpen. Zullen wij die lantaarns weer aansteken?' },
    ] },
];
const VOL = n => (/^(opa|juf|bakker|molenaar|buurvrouw)/i.test(n) ? n[0].toLowerCase() + n.slice(1) : n);
const KOOP = 4; // munten voor één hout of steen
let C = null;
const huisNieuw = () => ({ n: 0, kl: [0, 0, 0] });
/* opslag: goede antwoorden bij de vorige stap . laatste bouwdag . per huis 4 cijfers: stappen klaar en drie kleuren . bijzondere bestelling (buur-waar) */
function lees(t) {
  const x = String(t || '').split('.'), h = (x[2] || '').split('_');
  return { w: /^[0-4]-[a-z]+$/.test(x[3] || '') ? x[3] : '', b: x[0] && isFinite(+x[0]) ? +x[0] : null, d: +x[1] || 0, h: HUIZEN.map((H, i) => { const c = [...(h[i] || '')].map(Number), s = H.stappen || []; return { n: Math.min(3, c[0] || 0), kl: [0, 1, 2].map(j => (!s[j] || s[j].kleuren[c[j + 1]] ? c[j + 1] || 0 : 0)) }; }) };
}
function tekst(d) { return d.b === null ? '' : [d.b, d.d, d.h.map(h => [h.n, ...h.kl].join('')).join('_').replace(/(_0000)+$/, ''), ...(d.w ? [d.w] : [])].join('.'); }

const stap = (d, i) => (HUIZEN[i].stappen || [])[d.h[i].n];
const goedNu = d => (d.b === null ? 0 : Math.max(0, C.goed() - d.b));
const vandaagAl = d => d.d === C.dag();
function genoeg(d, i) { const s = stap(d, i), v = C.voorraad(); return !!s && goedNu(d) >= s.goed && v.munten >= s.munten && v.hout >= (s.hout || 0) && v.steen >= (s.steen || 0); }
const klaar = (d, i) => !!HUIZEN[i].stappen && d.h[i].n >= HUIZEN[i].stappen.length;
const nu = d => HUIZEN.findIndex((_, i) => !klaar(d, i)); // aan welk huis wordt nu gebouwd? -1 = alles klaar
const vrij = (d, i) => i === 0 || klaar(d, i - 1) || d.h[i].n > 0;
const kan = (d, i = nu(d)) => i >= 0 && vrij(d, i) && genoeg(d, i) && !vandaagAl(d);

/* ---------- tekenen ---------- */
function huis(d, i, nieuw = '') {
  const H = HUIZEN[i], h = d.h[i], lagen = (H.stappen || []).map((s, j) => ((j < h.n || (s.k === 'tuin' && h.n > 1)) && h.kl[j] ? `<img src="assets/dp_${H.k}_${s.k}_${s.kleuren[h.kl[j]]}.webp" alt="" draggable="false">` : '')).join('');
  return `<span class="dp-huis ${nieuw ? 'nieuw' : ''}"><img src="assets/dp_${H.k}_${h.n}.webp" alt="" draggable="false">${lagen}</span>`;
}
function kaart(d, groot) {
  const t = groot ? 'button' : 'span', volg = HUIZEN.map((_, i) => i).sort((a, b) => HUIZEN[a].op[1] - HUIZEN[b].op[1]);
  return `<${groot ? 'div' : 'span'} class="dp-kaart ${groot ? 'groot' : ''}"><img class="dp-land" src="assets/dp_kaart.webp" alt="" draggable="false">${groot ? '<button class="dp-toren" data-toren aria-label="De vuurtoren"></button>' : ''}${volg.map(i => {
    const H = HUIZEN[i], [x, y, w] = H.op;
    return `<${t} ${groot ? `data-huis="${i}" aria-label="Het huis van ${H.naam}"` : ''} class="dp-plek ${vrij(d, i) ? '' : 'mist'} ${groot && kan(d, i) ? 'roept' : ''}" style="left:${x}%;bottom:${100 - y}%;width:${w}%">${huis(d, i)}${groot ? `<b class="dp-bord">${H.wie}</b>` : ''}</${t}>`;
  }).join('')}<i class="dp-mist"></i></${groot ? 'div' : 'span'}>`;
}
const voor = () => (C.voorlees() ? '<button class="knop knop-klein knop-licht dp-voor" data-voor>&#128264; Lees voor</button>' : '');
const koppelVoor = t => { const b = C.body.querySelector('[data-voor]'); if (b) b.addEventListener('click', () => C.spreek(t)); };
const op = (s, f) => C.body.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));

/* ---------- schermen ---------- */
function open(bericht = '') {
  if (C.bezig()) return; const d = C.dp(); C.openOefen('Het dorp'); C.munten();
  if (d.b === null) { d.b = C.goed(); C.bewaar(); } // vanaf nu tellen zijn goede antwoorden mee
  const i = nu(d), wie = i < 0 ? '' : VOL(HUIZEN[i].naam);
  const t = bericht || (i < 0 ? 'Alle huizen zijn weer heel. Nu de lantaarns nog. Wie kan er mooie stenen slijpen?' : d.h[i].n ? `Tik op het huis van ${wie} en bouw verder.` : i ? `Kijk, de mist trekt weg bij ${wie}. Tik op het huis.` : 'Dit dorp ligt al jaren in de mist. Niemand weet meer waarom. Buurvrouw Fatma weet er iets van. Tik op haar huis.');
  C.body.innerHTML = `<div class="dp">${kaart(d, true)}<div class="dp-zeg" aria-live="polite">${voor()}<p>${t}</p></div></div>`; C.body.scrollTop = 0; koppelVoor(t);
  const zeg = x => { const e = C.body.querySelector('.dp-zeg'); e.innerHTML = `${voor()}<p>${x}</p>`; koppelVoor(x); };
  op('[data-huis]', b => { const i = +b.dataset.huis, H = HUIZEN[i]; C.geluid.plop(); if (vrij(d, i)) return bij(i); zeg(`Hier woont ${VOL(H.naam)}. Zijn huis ligt nog diep in de mist. Help eerst ${VOL(HUIZEN[nu(d)].naam)}.`.replace('Zijn huis', H.wie === 'Noor' ? 'Haar huis' : 'Zijn huis')); });
  op('[data-toren]', () => { C.geluid.plop(); zeg('De oude vuurtoren is donker. Zijn licht is al heel lang uit.'); });
}
function bij(i, nieuw = -1) {
  const d = C.dp(), H = HUIZEN[i], h = d.h[i], s = stap(d, i), v = C.voorraad(); C.openOefen(`Het huis van ${H.wie}`); C.munten();
  const eis = s && [C.eis('energie', goedNu(d), s.goed, 'goede antwoorden'), C.eis('munt1', v.munten, s.munten, 'munten'), s.hout ? C.eis('hout', v.hout, s.hout, 'hout') : '', s.steen ? C.eis('steen', v.steen, s.steen, 'steen') : ''].join('');
  // rotsen en stronken raken op: wat hij mist, kan hij hier kopen
  const mist = s && !vandaagAl(d) ? (v.hout < (s.hout || 0) ? 'hout' : v.steen < (s.steen || 0) ? 'steen' : '') : '', koop = mist ? `<button class="knop knop-klein knop-licht dp-koop" data-koop="${mist}" ${v.munten >= KOOP ? '' : 'disabled'}>Koop 1 ${mist} voor ${KOOP} munten</button>` : '';
  const uit = !s ? '' : vandaagAl(d) ? 'Vandaag heb je hier al gebouwd. Morgen kun je weer verder.' : `Goede antwoorden tellen op elke plek van de boerderij. ${s.steen ? 'Steen krijg je van rotsen.' : 'Hout krijg je van boomstronken.'}`;
  const bouw = s ? `<h3>Maak ${s.naam}</h3><p class="klein bh-stap">Stap ${h.n + 1} van ${H.stappen.length}</p>${eis}${koop}<button class="knop knop-oranje" id="dp-bouw" ${kan(d, i) ? '' : 'disabled'}>Maak</button><p class="klein">${uit}</p>` : `<h3>Het huis is klaar</h3><p>De kleuren mag je blijven veranderen.</p><p>${H.wie} doet nu soms een bijzondere bestelling. Die betaalt beter.</p>`;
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
  const i = nu(d), s = i < 0 ? null : stap(d, i), H = HUIZEN[i], t = d.b === null ? 'Er ligt een dorp in de mist' : !s ? 'Alle vijf huizen zijn klaar' : kan(d) ? `Maak ${s.naam} van ${H.wie}` : vandaagAl(d) ? 'Morgen kun je verder bouwen' : `Huis van ${H.wie}: ${d.h[i].n} van 3 klaar`;
  return { roept: d.b === null || kan(d), html: `${kaart(d, false)}<span class="bh-tekst"><span class="plek-naam">Het dorp</span><span class="geb-stand">${t}</span></span>` };
}
function ouderTekst(t, naam) {
  const d = lees(t), i = nu(d), H = HUIZEN[i], s = i < 0 ? null : stap(d, i), af = HUIZEN.filter((_, j) => klaar(d, j)).length, eis = s && [`${s.goed} goede antwoorden sinds de vorige stap`, `${s.munten} munten`, s.hout ? `${s.hout} hout` : '', s.steen ? `${s.steen} steen` : ''].filter(Boolean).join(', ');
  return `<p>${d.b === null ? `${naam} is nog niet in het dorp geweest.` : `Huizen klaar: <b>${af} van de ${HUIZEN.length}</b>.${s ? ` Hij werkt nu aan het huis van ${H.wie}: ${d.h[i].n} van de ${H.stappen.length} stappen klaar.` : ''}`}${s ? ` De volgende stap is ${s.naam}. Nodig: ${eis}.` : ''}</p><p class="klein">Hij kan hooguit één stap per dag bouwen. Na elke stap leest hij een kort stukje verhaal. Daar horen geen vragen bij. Is een huis klaar, dan doet die buur soms een bijzondere bestelling die beter betaalt.</p>`;
}
window.MV_DORP = { lees, tekst, kaartje, ouderTekst, zet: c => { C = c; }, open, kan: d => kan(d), stapNaam: d => { const i = nu(d); return i < 0 ? '' : `${stap(d, i).naam} van ${VOL(HUIZEN[i].naam)}`; }, klaar, HUIZEN };
})();
