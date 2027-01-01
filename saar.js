/* Juwelier Saar: edelstenen slijpen door een patroon te spiegelen. Moeilijkheid volgt ongemerkt het niveau van meetkunde.
   MV_SAAR.slijp(o): o = { C, niv, kleur, titel, zin, facet (0-2), naFacet(nr, inEenKeerGoed), klaar(), terug() } */
(() => {
'use strict';
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), K = l => l[R(0, l.length - 1)];
const FACETTEN = 3;
const TINT = { rood: ['#e5344a', '#ffb3bd', '#a3132b'], blauw: ['#2f7fe0', '#b5d6ff', '#14509f'], groen: ['#27a65a', '#aeeec6', '#0f6a35'], goud: ['#f4b71e', '#fff0b0', '#a8740a'], wit: ['#dcebf7', '#ffffff', '#7d9bb5'] };
const NAAM = { rood: 'rood', blauw: 'blauw', groen: 'groen', goud: 'goud', wit: 'wit' };
/* per niveau: welke spiegellijn, grootte van de gegeven kant, hoeveel tegels en hoeveel kleuren.
   s = staande lijn, l = liggende lijn, d = schuine lijn, k = kruis van twee lijnen */
const MAAT = [
  { s: [3, 4], n: 4, kl: 1 },
  { s: [3, 4], l: [4, 3], n: 5, kl: 1 },
  { s: [3, 5], l: [5, 3], n: 6, kl: 2 },
  { s: [4, 5], l: [5, 4], n: 7, kl: 2 },
  { l: [6, 3], d: [6, 6], k: [3, 3], n: 7, kl: 2 },
  { l: [6, 3], d: [6, 6], k: [3, 3], n: 7, kl: 3 },
];
/* een patroon: b x h vakjes; geg = gegeven tegels, doel = wat erbij moet, vast = vakjes die niet meedoen */
function maak(niv, vorige) {
  const m = MAAT[Math.max(0, Math.min(5, niv))], soorten = ['s', 'l', 'd', 'k'].filter(x => m[x]), s = K(soorten.length > 1 ? soorten.filter(x => x !== vorige) : soorten), [w, h] = m[s];
  const B = s === 's' || s === 'k' ? w * 2 : w, H = s === 'l' || s === 'k' ? h * 2 : h, n = s === 'k' ? 4 : m.n, id = (x, y) => y * B + x;
  const mag = (x, y) => x >= 0 && y >= 0 && x < w && y < h && (s !== 'd' || y > x);
  const beeld = (x, y) => (s === 's' ? [[B - 1 - x, y]] : s === 'l' ? [[x, H - 1 - y]] : s === 'd' ? [[y, x]] : [[B - 1 - x, y], [x, H - 1 - y], [B - 1 - x, H - 1 - y]]);
  const sleutel = l => l.map(c => c.join()).sort().join(';');
  let c = [];
  for (let q = 0; q < 400; q++) {
    c = []; const st = []; while (c.length < n) {
      const van = c.length && Math.random() < .8 ? K(c) : null, p = van ? [van[0] + K([-1, 0, 1]), van[1] + K([-1, 0, 1])] : [R(0, w - 1), R(0, h - 1)];
      if (mag(...p) && !c.some(a => a[0] === p[0] && a[1] === p[1])) c.push(p); if (st.push(0) > 500) break;
    }
    const k = c.map((a, i) => [...a, i % m.kl]);
    // schuiven of overtekenen mag niet hetzelfde geven als spiegelen
    const fx = k.map(([x, y, z]) => [w - 1 - x, y, z]), fy = k.map(([x, y, z]) => [x, h - 1 - y, z]), t = sleutel(k);
    if (c.length === n && (s === 'd' || (((s !== 's' && s !== 'k') || sleutel(fx) !== t) && ((s !== 'l' && s !== 'k') || sleutel(fy) !== t))) && new Set(c.map(a => a[0])).size > 1 && new Set(c.map(a => a[1])).size > 1) break;
  }
  const geg = new Map(), doel = new Map(), bron = new Map();
  c.forEach(([x, y], i) => { geg.set(id(x, y), i % m.kl); beeld(x, y).forEach(([a, b]) => { doel.set(id(a, b), i % m.kl); bron.set(id(a, b), id(x, y)); }); });
  const dicht = new Set(); for (let y = 0; y < H; y++) for (let x = 0; x < B; x++) if (s === 'd' ? y >= x : x < w && y < h) dicht.add(id(x, y));
  return { s, B, H, kl: m.kl, geg, doel, bron, dicht };
}
const UITLEG = {
  s: ['De rode lijn is een spiegel. Maak de andere kant af.', 'Boven blijft boven. Links en rechts wisselen om.'],
  l: ['De rode lijn is een spiegel. Maak de onderkant af.', 'Links blijft links. Boven en onder wisselen om.'],
  d: ['De schuine lijn is een spiegel. Maak de andere kant af.', 'Vouw in gedachten op de schuine lijn. Een rij onder de lijn wordt een kolom boven de lijn.'],
  k: ['Nu zijn er twee spiegels. Maak alle andere stukken af.', 'Spiegel eerst naar rechts. Spiegel daarna alles naar beneden.'],
};
const teken = ['<path d="M50 24 76 50 50 76 24 50Z"/>', '<circle cx="50" cy="50" r="21"/>', '<path d="M50 24 76 72H24Z"/>']; // vorm per kleur, zodat kleuren zien niet hoeft
const tegel = (kl, z) => { const t = TINT[kl]; return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="14" fill="${t[0]}"/><path d="M4 18A14 14 0 0 1 18 4H82L66 26H26V66L4 84Z" fill="${t[1]}" opacity=".75"/><path d="M96 82A14 14 0 0 1 82 96H18L34 74H74V34L96 16Z" fill="${t[2]}" opacity=".55"/><g fill="#fff" opacity=".92">${teken[z]}</g></svg>`; };

function slijp(o) {
  const C = o.C, kleuren = [o.kleur, ...['goud', 'wit'].filter(x => x !== o.kleur)]; let nr = o.facet || 0, vorige = '', T = 0;
  const weg = () => !C.body.querySelector('.sl'); // intussen gesloten
  function patroon() {
    const p = maak(o.niv, vorige); vorige = p.s; let pen = 0, fouten = 0, af = false; const leg = new Map(), goed = new Set();
    C.openOefen(o.titel);
    const lijn = { s: '<line x1="50" y1="0" x2="50" y2="100"/>', l: '<line x1="0" y1="50" x2="100" y2="50"/>', d: '<line x1="0" y1="0" x2="100" y2="100"/>', k: '<line x1="50" y1="0" x2="50" y2="100"/><line x1="0" y1="50" x2="100" y2="50"/>' }[p.s];
    let vak = ''; for (let i = 0; i < p.B * p.H; i++) { const r = Math.floor(i / p.B) + 1, k = i % p.B + 1; vak += p.dicht.has(i) ? `<span class="sl-vak vast" data-i="${i}">${p.geg.has(i) ? tegel(kleuren[p.geg.get(i)], p.geg.get(i)) : ''}</span>` : `<button class="sl-vak" data-i="${i}" aria-label="Rij ${r}, vakje ${k}, leeg"></button>`; }
    const stip = Array.from({ length: FACETTEN }, (_, i) => `<i class="${i < nr ? 'af' : i === nr ? 'nu' : ''}"></i>`).join('');
    C.body.innerHTML = `<div class="sl"><div class="sl-kop"><img src="assets/dp_saar.webp" alt="Juwelier Saar"><div class="dp-ballon"><p class="sl-zeg" aria-live="polite"></p>${C.voorlees() ? '<button class="knop knop-klein knop-licht dp-voor" data-zegvoor>&#128264; Lees voor</button>' : ''}</div></div>
      <div class="sl-tafel"><div class="sl-stand" role="img" aria-label="Kant ${nr + 1} van ${FACETTEN}">${stip}</div>
      <div class="sl-rooster" style="grid-template-columns:repeat(${p.B},1fr);aspect-ratio:${p.B}/${p.H};--b:${p.B};--h:${p.H}">${vak}<svg class="sl-lijn" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lijn}</svg></div>
      ${p.kl > 1 ? `<div class="sl-pennen" role="group" aria-label="Kies een kleur">${kleuren.slice(0, p.kl).map((k, i) => `<button data-pen="${i}" aria-label="${NAAM[k]}" aria-pressed="${!i}">${tegel(k, i)}</button>`).join('')}</div>` : ''}</div>
      <button class="knop knop-licht sl-terug" data-stop>Terug naar Saar</button></div>`;
    C.body.scrollTop = 0;
    const $ = s => C.body.querySelector(s), vakje = i => $(`.sl-vak[data-i="${i}"]`); let tekst = '';
    const zeg = t => { tekst = t; $('.sl-zeg').textContent = t; };
    zeg(`${nr === (o.facet || 0) && o.zin ? o.zin + ' ' : ''}${UITLEG[p.s][0]}${p.kl > 1 && !nr ? ' Kies eerst een kleur.' : ''}`);
    if ($('[data-zegvoor]')) $('[data-zegvoor]').addEventListener('click', () => C.spreek(tekst));
    $('[data-stop]').addEventListener('click', () => { clearTimeout(T); o.terug(); });
    C.body.querySelectorAll('[data-pen]').forEach(b => b.addEventListener('click', () => { pen = +b.dataset.pen; C.body.querySelectorAll('[data-pen]').forEach(x => x.setAttribute('aria-pressed', x === b)); }));
    const toon = i => { const b = vakje(i), z = leg.get(i); b.innerHTML = z === undefined ? '' : tegel(kleuren[z], z); b.setAttribute('aria-label', `Rij ${Math.floor(i / p.B) + 1}, vakje ${i % p.B + 1}, ${z === undefined ? 'leeg' : NAAM[kleuren[z]]}`); };
    function kijkNa() {
      const mis = [...leg].filter(([i, z]) => p.doel.get(i) !== z).map(x => x[0]); [...leg.keys()].forEach(i => { if (!mis.includes(i)) { goed.add(i); vakje(i).classList.add('goed'); } });
      if (!mis.length) {
        af = true; C.geluid.goed(); $('.sl-rooster').classList.add('af'); zeg(K(['Precies gelijk. Wat glanst hij mooi.', 'Ja, beide kanten zijn hetzelfde.', 'Heel netjes geslepen.'])); nr++; o.naFacet(nr, !fouten);
        $('.sl-stand').children[nr - 1].className = 'af';
        T = setTimeout(() => { if (weg()) return; if (nr >= FACETTEN) o.klaar(); else patroon(); }, 1500); return;
      }
      fouten++; C.geluid.bijna(); af = true; mis.forEach(i => vakje(i).classList.add('mis'));
      zeg(fouten === 1 ? `${mis.length === 1 ? 'Eén tegel ligt' : `${mis.length} tegels liggen`} nog niet goed. Tel hoeveel vakjes de tegel van de rode lijn af ligt.` : fouten === 2 ? UITLEG[p.s][1] : 'Kijk, deze twee horen bij elkaar. Ze liggen even ver van de lijn.');
      T = setTimeout(() => { if (weg()) return; mis.forEach(i => { leg.delete(i); toon(i); vakje(i).classList.remove('mis'); }); af = false; if (fouten >= 3) { const t = [...p.doel.keys()].find(i => !goed.has(i)); vakje(t).classList.add('hulp'); vakje(p.bron.get(t)).classList.add('hulp'); } }, 1100);
    }
    C.body.querySelectorAll('button.sl-vak').forEach(b => b.addEventListener('click', () => {
      const i = +b.dataset.i; if (af || goed.has(i)) return;
      if (leg.get(i) === pen) leg.delete(i); else leg.set(i, pen);
      C.body.querySelectorAll('.hulp').forEach(x => x.classList.remove('hulp')); C.geluid.plop(); toon(i);
      if (leg.size === p.doel.size) kijkNa();
    }));
    slijp.nu = p; // voor de test
  }
  patroon();
}
window.MV_SAAR = { slijp, maak, FACETTEN };
})();
