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
/* de lantaarns: per huis welke edelsteen Saar nodig heeft (lv = soort in de ketting juweel), de kleur van het licht en wat Saar daarna vertelt. Zelfde volgorde als HUIZEN. */
const STEEN = { 1: 'robijn', 2: 'saffier', 3: 'smaragd' };
const LAMPEN = [
  { lv: 1, kleur: 'rood', op: [86, 2], titel: 'De man met het meel', verhaal: 'Kijk, hij brandt. Wat een warm licht. Nu moet ik je iets vertellen. De man met de kar vol meel was mijn vader. Ik zat naast hem en zag hoe Fatma haar steen gaf. Pas veel later hoorde ik wat die steen voor het dorp betekende. Daarom ben ik hier.' },
  { lv: 3, kleur: 'groen', op: [8, 3], titel: 'Licht van twee kanten', verhaal: 'Weet je waarom een lichtsteen twee gelijke kanten heeft? Het licht kaatst heen en weer tussen die kanten. Is er één scheef, dan gaat het licht uit. Deze is precies goed. Mees heeft meteen een brood voor mij gebakken. Ik mocht het opeten onder zijn groene lamp.' },
  { lv: 2, kleur: 'blauw', op: [88, 2], titel: 'De belofte aan Sjors', verhaal: 'Sjors keek heel lang naar het blauwe licht. Toen zei hij zacht dat hij de steen zo weer zou weggeven, als er iemand ziek was. Ik heb hem beloofd dat dit niet meer hoeft. Ik blijf hier wonen. Is er een steen nodig, dan slijpen wij er gewoon een bij.' },
  { lv: 1, kleur: 'rood', op: [88, 2], titel: 'De oude dekens', verhaal: 'Toen de lamp aanging, luidde de bel. Noor trok stiekem aan het touw. De kinderen van toen zijn nu groot. Drie van hen stonden vanavond voor de school. Ze hadden het rode licht van ver gezien. Alle drie hadden ze hun oude deken nog bij zich.' },
  { lv: 3, kleur: 'groen', op: [10, 3], titel: 'De lamp van opa', verhaal: 'Jip heeft de lantaarn zelf opgehangen. Onderop stond een naam gekrast. Het was de naam van zijn opa. Jip was een tijdje stil. Toen zei hij dat de lamp van opa weer brandt. Kijk eens naar de zee. De mist is dunner, maar hij is er nog. Er ontbreekt nog één licht, het grootste van allemaal.' },
];
const KOOP = 4; // munten voor één hout of steen
let C = null;
const huisNieuw = () => ({ n: 0, kl: [0, 0, 0] });
/* opslag: goede antwoorden bij de vorige stap . laatste bouwdag . per huis 4 cijfers: stappen klaar en drie kleuren . bijzondere bestelling (buur-waar) . per huis de lantaarn: 0-2 kanten geslepen, 3 = brandt */
function lees(t) {
  const x = String(t || '').split('.'), h = (x[2] || '').split('_');
  return { l: HUIZEN.map((_, i) => Math.min(3, +(x[4] || '')[i] || 0)), w: /^[0-4]-[a-z]+$/.test(x[3] || '') ? x[3] : '', b: x[0] && isFinite(+x[0]) ? +x[0] : null, d: +x[1] || 0, h: HUIZEN.map((H, i) => { const c = [...(h[i] || '')].map(Number), s = H.stappen || []; return { n: Math.min(3, c[0] || 0), kl: [0, 1, 2].map(j => (!s[j] || s[j].kleuren[c[j + 1]] ? c[j + 1] || 0 : 0)) }; }) };
}
function tekst(d) { return d.b === null ? '' : [d.b, d.d, d.h.map(h => [h.n, ...h.kl].join('')).join('_').replace(/(_0000)+$/, ''), ...(d.w || d.l.some(Boolean) ? [d.w] : []), ...(d.l.some(Boolean) ? [d.l.join('')] : [])].join('.'); }

const stap = (d, i) => (HUIZEN[i].stappen || [])[d.h[i].n];
const goedNu = d => (d.b === null ? 0 : Math.max(0, C.goed() - d.b));
const vandaagAl = d => d.d === C.dag();
function genoeg(d, i) { const s = stap(d, i), v = C.voorraad(); return !!s && goedNu(d) >= s.goed && v.munten >= s.munten && v.hout >= (s.hout || 0) && v.steen >= (s.steen || 0); }
const klaar = (d, i) => !!HUIZEN[i].stappen && d.h[i].n >= HUIZEN[i].stappen.length;
const nu = d => HUIZEN.findIndex((_, i) => !klaar(d, i)); // aan welk huis wordt nu gebouwd? -1 = alles klaar
const vrij = (d, i) => i === 0 || klaar(d, i - 1) || d.h[i].n > 0;
const kan = (d, i = nu(d)) => i >= 0 && vrij(d, i) && genoeg(d, i) && !vandaagAl(d);

const brandt = (d, i) => d.l[i] >= 3, branden = d => d.l.filter(x => x >= 3).length;
const saarEr = d => klaar(d, 0); // Saar komt zodra het eerste huis klaar is
const slijpKan = d => saarEr(d) && HUIZEN.some((_, i) => klaar(d, i) && !brandt(d, i) && C.stenen(LAMPEN[i].lv) > 0);
const GLOED = { rood: '#ff5a4d', blauw: '#4da3ff', groen: '#43d67c' };
const lampje = (d, i) => { const a = brandt(d, i), L = LAMPEN[i], g = a ? GLOED[L.kleur] : '#59616b'; return `<i class="dp-lamp ${a ? 'aan' : ''}" style="left:${L.op[0]}%;bottom:${L.op[1]}%;--gl:${g}"><svg viewBox="0 0 40 84" aria-hidden="true"><path d="M20 84V58" stroke="#4d2c14" stroke-width="5"/><path d="M12 22Q20 4 28 22" fill="none" stroke="#2f3338" stroke-width="3"/><path d="M7 30 20 18 33 30Z" fill="#3c4249" stroke="#22262b" stroke-width="2"/><rect x="9" y="30" width="22" height="25" rx="2" fill="${a ? '#fff6d8' : '#aeb6bd'}" stroke="#22262b" stroke-width="2.5"/>${a ? `<path d="M20 31.5 29.5 42.5 20 53.5 10.5 42.5Z" fill="${g}" stroke="#fff" stroke-width="1.5"/>` : ''}<rect x="6" y="54" width="28" height="6" rx="2" fill="#3c4249" stroke="#22262b" stroke-width="2"/></svg></i>`; };

/* ---------- tekenen ---------- */
function huis(d, i, nieuw = '') {
  const H = HUIZEN[i], h = d.h[i], lagen = (H.stappen || []).map((s, j) => ((j < h.n || (s.k === 'tuin' && h.n > 1)) && h.kl[j] ? `<img src="assets/dp_${H.k}_${s.k}_${s.kleuren[h.kl[j]]}.webp" alt="" draggable="false">` : '')).join('');
  return `<span class="dp-huis ${nieuw ? 'nieuw' : ''}"><img src="assets/dp_${H.k}_${h.n}.webp" alt="" draggable="false">${lagen}${klaar(d, i) ? lampje(d, i) : ''}</span>`;
}
function kaart(d, groot) {
  const t = groot ? 'button' : 'span', volg = HUIZEN.map((_, i) => i).sort((a, b) => HUIZEN[a].op[1] - HUIZEN[b].op[1]);
  return `<${groot ? 'div' : 'span'} class="dp-kaart ${groot ? 'groot' : ''}"><img class="dp-land" src="assets/dp_kaart.webp" alt="" draggable="false">${groot ? '<button class="dp-toren" data-toren aria-label="De vuurtoren"></button>' : ''}${volg.map(i => {
    const H = HUIZEN[i], [x, y, w] = H.op;
    return `<${t} ${groot ? `data-huis="${i}" aria-label="Het huis van ${H.naam}"` : ''} class="dp-plek ${vrij(d, i) ? '' : 'mist'} ${groot && kan(d, i) ? 'roept' : ''}" style="left:${x}%;bottom:${100 - y}%;width:${w}%">${huis(d, i)}${groot ? `<b class="dp-bord">${H.wie}</b>` : ''}</${t}>`;
  }).join('')}${saarEr(d) ? `<${t} ${groot ? 'data-saar aria-label="De werkplaats van juwelier Saar"' : ''} class="dp-plek dp-saar ${groot && slijpKan(d) ? 'roept' : ''}"><span class="dp-huis"><img src="assets/dp_saarkar.webp" alt="" draggable="false"></span>${groot ? '<b class="dp-bord">Saar</b>' : ''}</${t}>` : ''}<i class="dp-mist"></i></${groot ? 'div' : 'span'}>`;
}
const voor = () => (C.voorlees() ? '<button class="knop knop-klein knop-licht dp-voor" data-voor>&#128264; Lees voor</button>' : '');
const koppelVoor = t => { const b = C.body.querySelector('[data-voor]'); if (b) b.addEventListener('click', () => C.spreek(t)); };
const op = (s, f) => C.body.querySelectorAll(s).forEach(b => b.addEventListener('click', () => f(b)));

/* ---------- schermen ---------- */
function open(bericht = '') {
  if (C.bezig()) return; const d = C.dp(); C.openOefen('Het dorp'); C.munten();
  if (d.b === null) { d.b = C.goed(); C.bewaar(); } // vanaf nu tellen zijn goede antwoorden mee
  const i = nu(d), wie = i < 0 ? '' : VOL(HUIZEN[i].naam);
  const t = bericht || (i < 0 ? (branden(d) < 5 ? `Alle huizen zijn weer heel. Er ${branden(d) === 1 ? 'brandt 1 lantaarn' : `branden ${branden(d)} lantaarns`}. Ga naar Saar en maak ze alle vijf aan.` : 'Alle vijf lantaarns branden. Alleen de vuurtoren is nog donker.') : i === 1 && !d.h[1].n && !d.l[0] ? `Er is iemand in het dorp gekomen: juwelier Saar. Tik op haar wagen. Ook bij ${wie} trekt de mist weg.` : d.h[i].n ? `Tik op het huis van ${wie} en bouw verder.` : i ? `Kijk, de mist trekt weg bij ${wie}. Tik op het huis.` : 'Dit dorp ligt al jaren in de mist. Niemand weet meer waarom. Buurvrouw Fatma weet er iets van. Tik op haar huis.');
  C.body.innerHTML = `<div class="dp">${kaart(d, true)}<div class="dp-zeg" aria-live="polite">${voor()}<p>${t}</p></div></div>`; C.body.scrollTop = 0; koppelVoor(t);
  const zeg = x => { const e = C.body.querySelector('.dp-zeg'); e.innerHTML = `${voor()}<p>${x}</p>`; koppelVoor(x); };
  op('[data-huis]', b => { const i = +b.dataset.huis, H = HUIZEN[i]; C.geluid.plop(); if (vrij(d, i)) return bij(i); zeg(`Hier woont ${VOL(H.naam)}. Zijn huis ligt nog diep in de mist. Help eerst ${VOL(HUIZEN[nu(d)].naam)}.`.replace('Zijn huis', H.wie === 'Noor' ? 'Haar huis' : 'Zijn huis')); });
  op('[data-saar]', () => { C.geluid.plop(); saar(); });
  op('[data-toren]', () => { C.geluid.plop(); zeg(branden(d) < 5 ? 'De oude vuurtoren is donker. Zijn licht is al heel lang uit.' : 'De vuurtoren is nog donker. Saar zoekt uit welke steen zo groot is dat hij over de hele zee schijnt.'); });
}
function bij(i, nieuw = -1) {
  const d = C.dp(), H = HUIZEN[i], h = d.h[i], s = stap(d, i), v = C.voorraad(); C.openOefen(`Het huis van ${H.wie}`); C.munten();
  const eis = s && [C.eis('energie', goedNu(d), s.goed, 'goede antwoorden'), C.eis('munt1', v.munten, s.munten, 'munten'), s.hout ? C.eis('hout', v.hout, s.hout, 'hout') : '', s.steen ? C.eis('steen', v.steen, s.steen, 'steen') : ''].join('');
  // rotsen en stronken raken op: wat hij mist, kan hij hier kopen
  const mist = s && !vandaagAl(d) ? (v.hout < (s.hout || 0) ? 'hout' : v.steen < (s.steen || 0) ? 'steen' : '') : '', koop = mist ? `<button class="knop knop-klein knop-licht dp-koop" data-koop="${mist}" ${v.munten >= KOOP ? '' : 'disabled'}>Koop 1 ${mist} voor ${KOOP} munten</button>` : '';
  const uit = !s ? '' : vandaagAl(d) ? 'Vandaag heb je hier al gebouwd. Morgen kun je weer verder.' : `Goede antwoorden tellen op elke plek van de boerderij. ${s.steen ? 'Steen krijg je van rotsen.' : 'Hout krijg je van boomstronken.'}`;
  const bouw = s ? `<h3>Maak ${s.naam}</h3><p class="klein bh-stap">Stap ${h.n + 1} van ${H.stappen.length}</p>${eis}${koop}<button class="knop knop-oranje" id="dp-bouw" ${kan(d, i) ? '' : 'disabled'}>Maak</button><p class="klein">${uit}</p>` : `<h3>Het huis is klaar</h3><p>De kleuren mag je blijven veranderen.</p><p>${H.wie} doet nu soms een bijzondere bestelling. Die betaalt beter.</p>${brandt(d, i) ? '' : `<p>De lantaarn is nog leeg. Er hoort een ${STEEN[LAMPEN[i].lv]} in.</p><button class="knop knop-oranje" data-naarsaar>Naar Saar</button>`}`;
  const verf = H.stappen.map((x, j) => (j < h.n ? `<div class="bh-verf"><span>${x.verf}</span><div>${x.kleuren.map((k, q) => `<button class="bh-kleur" style="background:${KLEUREN[k]}" data-verf="${j}" data-kl="${q}" aria-label="${x.verf} ${k}" aria-pressed="${h.kl[j] === q}"></button>`).join('')}</div></div>` : '')).join('');
  const lees = H.stappen.slice(0, h.n).map((x, j) => `<button class="knop knop-klein knop-licht" data-lees="${j}">${j + 1}. ${x.titel}</button>`).join('');
  C.body.innerHTML = `<div class="bh-scherm dp-bij"><div class="bh-links dp-tuin">${huis(d, i, nieuw >= 0 ? 'ja' : '')}</div><div class="bh-rechts">${bouw}${verf ? `<div class="bh-verven">${verf}</div>` : ''}</div></div>
    ${lees ? `<div class="dp-lezen"><h3>Wat ${H.wie} vertelt</h3><div>${lees}</div></div>` : ''}<button class="knop knop-licht dp-terug" data-terug>Terug naar het dorp</button>`;
  op('[data-naarsaar]', () => saar()); op('[data-terug]', () => open()); op('[data-lees]', b => verhaal(i, +b.dataset.lees));
  op('[data-verf]', b => { h.kl[+b.dataset.verf] = +b.dataset.kl; C.geluid.plop(); C.bewaar(); const y = C.body.scrollTop; bij(i); C.body.scrollTop = y; const f = C.body.querySelector(`[data-verf="${b.dataset.verf}"][data-kl="${b.dataset.kl}"]`); if (f) f.focus({ preventScroll: true }); });
  op('[data-koop]', b => { if (C.voorraad().munten < KOOP) return; const w = b.dataset.koop; C.betaal(KOOP, w === 'hout' ? -1 : 0, w === 'steen' ? -1 : 0); C.geluid.munt(); C.bewaar(); const y = C.body.scrollTop; bij(i); C.body.scrollTop = y; });
  op('#dp-bouw', () => {
    const w = C.dp(); if (!kan(w, i)) return; const n = w.h[i].n;
    C.betaal(s.munten, s.hout || 0, s.steen || 0); w.h[i].n++; w.b = C.goed(); w.d = C.dag(); C.bewaar(); C.geluid.kist(); verhaal(i, n, true);
  });
}
const alineas = t => t.split('. ').reduce((a, z, q) => { const p = Math.floor(q / 3); a[p] = (a[p] ? a[p] + '. ' : '') + z; return a; }, []).map((p, q, l) => `<p>${p}${q < l.length - 1 ? '.' : ''}</p>`).join('');
function verhaal(i, j, nieuw) {
  const d = C.dp(), H = HUIZEN[i], s = H.stappen[j]; C.openOefen(`Het huis van ${H.wie}`);
  C.body.innerHTML = `<div class="dp-verhaal">${nieuw ? `<div class="dp-tuin dp-klein">${huis(d, i, 'ja')}</div>` : ''}<div class="dp-praat"><img src="assets/${H.kop}.webp" alt="${H.naam}"><div class="dp-ballon"><h3>${s.titel}</h3>${voor()}${alineas(s.verhaal)}</div></div><button class="knop knop-oranje" data-door>${nieuw ? 'Kies een kleur' : 'Terug naar het huis'}</button></div>`;
  C.body.scrollTop = 0; koppelVoor(`${s.titel}. ${s.verhaal}`); op('[data-door]', () => bij(i, nieuw ? j : -1));
}

/* ---------- juwelier Saar ---------- */
const HOE = { 1: 'Drie schatkisten worden samen een robijn. Ook koopman Barend heeft er soms een.', 2: 'Twee robijnen worden samen een saffier. Ook koopman Barend heeft er soms een.', 3: 'Twee saffieren worden samen een smaragd. Ook koopman Barend heeft er soms een.' };
function saar() {
  const d = C.dp(); C.openOefen('De werkplaats van Saar'); C.munten();
  const zin = branden(d) >= 5 ? 'Alle vijf lantaarns branden. Wat ziet het dorp er mooi uit. Wil je nog wat slijpen met gekleurd glas? Dat mag altijd.' : d.l.some(Boolean) ? 'Fijn dat je er bent. Welke lantaarn maken we vandaag?' : 'Dag, ik ben Saar. Ik slijp edelstenen. Breng je mij een steen? Dan slijpen we hem samen, tot beide kanten precies gelijk zijn. Pas dan geeft hij licht.';
  const rij = HUIZEN.map((H, i) => { if (!klaar(d, i)) return ''; const L = LAMPEN[i], n = STEEN[L.lv], heb = C.stenen(L.lv) > 0;
    return `<div class="sl-rij ${brandt(d, i) ? 'aan' : ''}"><img src="assets/juweel${L.lv}.webp" alt=""><div><b>De lantaarn van ${H.wie}</b><p class="klein">${brandt(d, i) ? 'Deze lantaarn brandt.' : heb ? `Je hebt een ${n}.${d.l[i] ? ` ${d.l[i]} van de 3 kanten zijn al geslepen.`.replace('1 van de 3 kanten zijn', '1 van de 3 kanten is') : ''}` : `Je hebt een ${n} nodig. ${HOE[L.lv]}`}</p></div>${brandt(d, i) ? `<button class="knop knop-klein knop-licht" data-lampverhaal="${i}">Lees het verhaal</button>` : heb ? `<button class="knop knop-klein knop-oranje" data-slijp="${i}">${d.l[i] ? 'Slijp verder' : 'Slijp'}</button>` : ''}</div>`; }).join('');
  const rest = HUIZEN.filter((_, i) => !klaar(d, i)).length;
  C.body.innerHTML = `<div class="dp-praat sl-begin"><img src="assets/dp_saar.webp" alt="Juwelier Saar"><div class="dp-ballon"><h3>Saar</h3>${voor()}${alineas(zin)}</div></div><div class="sl-lijst">${rij}</div>${rest ? `<p class="klein">${rest === 1 ? 'Er is nog één huis niet klaar.' : `Er zijn nog ${rest} huizen niet klaar.`} Is een huis klaar, dan hangt daar ook een lantaarn.</p>` : ''}
    <div class="sl-knoppen"><button class="knop ${slijpKan(d) ? 'knop-licht' : 'knop-groen'}" data-glas>Slijp met gekleurd glas</button><button class="knop knop-licht" data-terug>Terug naar het dorp</button></div>`;
  C.body.scrollTop = 0; koppelVoor(zin);
  op('[data-terug]', () => open()); op('[data-lampverhaal]', b => lampVerhaal(+b.dataset.lampverhaal)); op('[data-glas]', () => glas()); op('[data-slijp]', b => slijpSteen(+b.dataset.slijp));
}
const slijpBasis = () => ({ C, niv: C.niv(), terug: () => { C.klaarSessie(); saar(); } });
function slijpSteen(i) {
  if (C.wacht()) return; const d = C.dp(), L = LAMPEN[i]; if (brandt(d, i) || !klaar(d, i) || C.stenen(L.lv) < 1) return; C.startSessie();
  window.MV_SAAR.slijp({ ...slijpBasis(), kleur: L.kleur, titel: `De ${STEEN[L.lv]} voor ${HUIZEN[i].wie}`, facet: d.l[i],
    naFacet: (nr, goed) => { C.tel(goed); if (nr < 3) d.l[i] = nr; else { C.pakSteen(L.lv); d.l[i] = 3; } C.bewaar(); }, // de steen gaat pas weg als hij helemaal af is
    klaar: () => { C.klaarSessie(); C.geluid.kist(); lampVerhaal(i, true); } });
}
function glas() {
  if (C.wacht()) return; C.startSessie();
  window.MV_SAAR.slijp({ ...slijpBasis(), kleur: ['rood', 'blauw', 'groen'][Math.floor(Math.random() * 3)], titel: 'Slijpen met gekleurd glas', facet: 0, naFacet: (nr, goed) => { C.tel(goed); C.bewaar(); },
    klaar: () => { C.klaarSessie(); C.openOefen('De werkplaats van Saar'); C.body.innerHTML = '<div class="dp-praat sl-begin"><img src="assets/dp_saar.webp" alt="Juwelier Saar"><div class="dp-ballon"><h3>Mooi glas</h3><p>Dit stuk glas hang ik voor mijn raam. Je hebt er een geoefende hand voor.</p></div></div><div class="sl-knoppen"><button class="knop knop-oranje" data-nog>Nog een stuk glas</button><button class="knop knop-licht" data-sterug>Terug naar Saar</button></div>'; op('[data-nog]', () => glas()); op('[data-sterug]', () => saar()); } });
}
function lampVerhaal(i, nieuw) {
  const d = C.dp(), L = LAMPEN[i]; C.openOefen(`De lantaarn van ${HUIZEN[i].wie}`);
  C.body.innerHTML = `<div class="dp-verhaal"><div class="dp-tuin dp-klein dp-avond">${huis(d, i, nieuw ? 'ja' : '')}</div><div class="dp-praat"><img src="assets/dp_saar.webp" alt="Juwelier Saar"><div class="dp-ballon"><h3>${L.titel}</h3>${voor()}${alineas(L.verhaal)}</div></div><div class="sl-knoppen"><button class="knop knop-oranje" data-terug>Kijk in het dorp</button><button class="knop knop-licht" data-sterug>Terug naar Saar</button></div></div>`;
  C.body.scrollTop = 0; koppelVoor(`${L.titel}. ${L.verhaal}`); op('[data-terug]', () => open()); op('[data-sterug]', () => saar());
}

/* ---------- op de boerderij en in het ouderscherm ---------- */
function kaartje(d) {
  const i = nu(d), s = i < 0 ? null : stap(d, i), H = HUIZEN[i], t = d.b === null ? 'Er ligt een dorp in de mist' : slijpKan(d) && !kan(d) ? 'Saar kan een steen slijpen' : !s ? `Er branden ${branden(d)} van de 5 lantaarns` : kan(d) ? `Maak ${s.naam} van ${H.wie}` : vandaagAl(d) ? 'Morgen kun je verder bouwen' : `Huis van ${H.wie}: ${d.h[i].n} van 3 klaar`;
  return { roept: d.b === null || kan(d) || slijpKan(d), html: `${kaart(d, false)}<span class="bh-tekst"><span class="plek-naam">Het dorp</span><span class="geb-stand">${t}</span></span>` };
}
function ouderTekst(t, naam) {
  const d = lees(t), i = nu(d), H = HUIZEN[i], s = i < 0 ? null : stap(d, i), af = HUIZEN.filter((_, j) => klaar(d, j)).length, eis = s && [`${s.goed} goede antwoorden sinds de vorige stap`, `${s.munten} munten`, s.hout ? `${s.hout} hout` : '', s.steen ? `${s.steen} steen` : ''].filter(Boolean).join(', ');
  return `<p>${d.b === null ? `${naam} is nog niet in het dorp geweest.` : `Huizen klaar: <b>${af} van de ${HUIZEN.length}</b>.${s ? ` Hij werkt nu aan het huis van ${H.wie}: ${d.h[i].n} van de ${H.stappen.length} stappen klaar.` : ''}`}${s ? ` De volgende stap is ${s.naam}. Nodig: ${eis}.` : ''}</p>${klaar(d, 0) ? `<p>Lantaarns die branden: <b>${branden(d)} van de 5</b>. Voor elke lantaarn slijpt hij een edelsteen bij juwelier Saar. Dat doet hij door een patroon te spiegelen, zoals bij de spiegelvragen van meetkunde. Hoe moeilijk het patroon is, volgt zijn niveau van meetkunde.</p><p class="klein">Een patroon dat in één keer goed is, telt mee als goed antwoord bij meetkunde. Zijn niveau verandert er niet door, want dit is maar één soort opgave. Oefenen met gekleurd glas kan altijd.</p>` : ''}<p class="klein">Hij kan hooguit één stap per dag bouwen. Na elke stap leest hij een kort stukje verhaal. Daar horen geen vragen bij. Is een huis klaar, dan doet die buur soms een bijzondere bestelling die beter betaalt.</p>`;
}
window.MV_DORP = { lees, tekst, kaartje, ouderTekst, zet: c => { C = c; }, open, kan: d => kan(d), stapNaam: d => { const i = nu(d); return i < 0 ? '' : `${stap(d, i).naam} van ${VOL(HUIZEN[i].naam)}`; }, klaar, HUIZEN };
})();
