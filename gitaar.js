/* De gitaarhoek: luisteren naar een echte gitaar.
   Deel 1 (hier): rekenen aan geluid, zonder scherm. Deel 2: het scherm in de boomhut.
   Het geluid wordt alleen op het apparaat zelf bekeken. Er wordt niets opgenomen of verstuurd. */
(() => {
const MIDI_LAAG = 40, MIDI_HOOG = 84;
const SNAREN = [40, 45, 50, 55, 59, 64]; // E A D G B e
const hz = m => 440 * Math.pow(2, (m - 69) / 12);
const midiVan = f => 69 + 12 * Math.log2(f / 440);
/* grepen: fret per snaar van dik naar dun, x = niet spelen. De eerste is de greep van het blad, de andere tellen ook goed. */
const GREPEN = {
  Em: ['022000'], C: ['x32010', '032010'], G: ['xx0033', '320003', '320033'], D: ['xx0232', 'x00232'],
  A: ['x02220', '002220'], Bm: ['xx0432', 'x24432'], E: ['022100'], Am: ['x02210'], open: ['000000'],
};
const greepNoten = g => [...g].map((c, i) => (c === 'x' ? null : SNAREN[i] + +c)).filter(x => x !== null);

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
  for (let len = 2; len <= n; len <<= 1) {
    const h = len >> 1, wr = Math.cos(-2 * Math.PI / len), wi = Math.sin(-2 * Math.PI / len);
    for (let i = 0; i < n; i += len) {
      let cr = 1, ci = 0;
      for (let k = i; k < i + h; k++) {
        const xr = re[k + h] * cr - im[k + h] * ci, xi = re[k + h] * ci + im[k + h] * cr;
        re[k + h] = re[k] - xr; im[k + h] = im[k] - xi; re[k] += xr; im[k] += xi;
        const c = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = c;
      }
    }
  }
}
const recht = v => { const g = v.reduce((a, b) => a + b, 0) / v.length; let s = 0; const r = v.map(x => { const y = x - g; s += y * y; return y; }); s = Math.sqrt(s) || 1; return r.map(x => x / s); };
/* hoe sterk klinkt elke noot in dit stukje geluid (lengte: macht van 2) */
function notenBeeld(d, sr) {
  const n = d.length, re = new Float64Array(n), im = new Float64Array(n), v = [];
  for (let i = 0; i < n; i++) re[i] = d[i] * (.5 - .5 * Math.cos(2 * Math.PI * i / n));
  fft(re, im);
  for (let m = MIDI_LAAG; m <= MIDI_HOOG; m++) {
    const a = Math.round(hz(m - .35) * n / sr), b = Math.max(a, Math.round(hz(m + .35) * n / sr)); let x = 0;
    for (let k = a; k <= b; k++) x = Math.max(x, Math.hypot(re[k], im[k]));
    v.push(Math.sqrt(x));
  }
  return recht(v);
}
const MALLEN = Object.entries(GREPEN).flatMap(([naam, gs]) => gs.map(g => {
  const v = new Array(MIDI_HOOG - MIDI_LAAG + 1).fill(0), bij = (m, x) => { const i = Math.round(m) - MIDI_LAAG; if (i >= 0 && i < v.length) v[i] += x; };
  greepNoten(g).forEach(m => { [1, .6, .4, .25, .15].forEach((w, h) => bij(m + 12 * Math.log2(h + 1), w)); if (m < 50) { bij(m - 1, .3); bij(m + 1, .3); } });
  return { naam, v: recht(v.map(Math.sqrt)) };
}));
/* welk akkoord lijkt dit het meest? Geeft een cijfer per akkoord. */
function akkoordCijfers(d, sr) {
  const b = notenBeeld(d, sr), uit = {};
  MALLEN.forEach(({ naam, v }) => { let s = 0; for (let i = 0; i < v.length; i++) s += v[i] * b[i]; uit[naam] = Math.max(uit[naam] ?? -1, s); });
  return uit;
}
const AK_MIN = .5, AK_SPELING = .04;
function akkoordGoed(cijfers, wil) { return cijfers[wil] >= AK_MIN && cijfers[wil] >= Math.max(...Object.values(cijfers)) - AK_SPELING; }
/* toonhoogte van één snaar (YIN). Geeft null als er geen duidelijke toon is. */
function toonhoogte(d, sr) {
  const W = d.length >> 1, tMin = Math.floor(sr / 1100), tMax = Math.min(W - 1, Math.ceil(sr / 70)), y = new Float64Array(tMax + 2);
  let e = 0; for (let i = 0; i < d.length; i++) e += d[i] * d[i]; if (e / d.length < 1e-7) return null;
  let som = 0, t = -1; y[0] = 1;
  for (let tau = 1; tau <= tMax + 1; tau++) { let s = 0; for (let i = 0; i < W; i++) { const x = d[i] - d[i + tau]; s += x * x; } som += s; y[tau] = som ? s * tau / som : 1; }
  for (let tau = tMin; tau <= tMax; tau++) if (y[tau] < .15) { while (tau < tMax && y[tau + 1] < y[tau]) tau++; t = tau; break; }
  if (t < 0) return null;
  const a = y[t - 1], b = y[t], c = y[t + 1], n = a - 2 * b + c;
  return sr / (t + (n ? (a - c) / (2 * n) : 0));
}
/* Voor het stemmen: nauwkeuriger en beter bestand tegen kamergeluid.
   Stap 1: waar herhaalt het geluid zich (autocorrelatie, zonder gebrom onder 62 Hz). Stap 2: precies meten aan grondtoon en boventonen. */
let vensterR = null;
function autoc(re, im) { const n = re.length; for (let i = 0; i < n; i++) { re[i] = re[i] * re[i] + im[i] * im[i]; im[i] = 0; } fft(re, im); return re; }
function stemHoogte(d, sr) {
  const L = d.length, n = L * 2, re = new Float64Array(n), im = new Float64Array(n); let e = 0;
  const han = i => .5 - .5 * Math.cos(2 * Math.PI * i / L);
  if (!vensterR || vensterR.length !== n) { const a = new Float64Array(n), b = new Float64Array(n); for (let i = 0; i < L; i++) a[i] = han(i); fft(a, b); vensterR = autoc(a, b); }
  for (let i = 0; i < L; i++) { re[i] = d[i] * han(i); e += d[i] * d[i]; } if (e / L < 1e-8) return null;
  fft(re, im); const h = n / 2, mag = new Float64Array(h); for (let i = 0; i < h; i++) mag[i] = Math.hypot(re[i], im[i]);
  const lo = Math.ceil(62 * n / sr), hi = Math.floor(1400 * n / sr); for (let i = 0; i < n; i++) { const k = i > h ? n - i : i; if (k < lo || k > hi) re[i] = im[i] = 0; }
  const ac = autoc(re, im), r = t => ac[t] / ac[0] * vensterR[0] / vensterR[t], tMin = Math.floor(sr / 420), tMax = Math.ceil(sr / 64); let best = 0; const top = [];
  for (let t = tMin; t <= tMax; t++) { const x = r(t); if (x > r(t - 1) && x >= r(t + 1)) { top.push([t, x]); best = Math.max(best, x); } }
  if (best < .5) return null;
  const t0 = top.find(x => x[1] > best * .9)[0], a = r(t0 - 1), b = r(t0), c = r(t0 + 1), grof = sr / (t0 + (a - c) / (2 * (a - 2 * b + c)));
  const m = [];
  for (let k = 1; k <= 6 && k * grof < 1350; k++) {
    let p = 0; const van = Math.floor(k * grof * .975 * n / sr), tot = Math.ceil(k * grof * 1.025 * n / sr);
    for (let i = van; i <= tot; i++) if (!p || mag[i] > mag[p]) p = i;
    if (p <= van || p >= tot) continue; const x = Math.log(mag[p - 1]), y = Math.log(mag[p]), z = Math.log(mag[p + 1]);
    m.push([(p + (x - z) / (2 * (x - 2 * y + z))) * sr / n / k, mag[p] * k]);
  }
  if (!m.length) return grof;
  m.sort((x, y) => x[0] - y[0]); const half = m.reduce((x, y) => x + y[1], 0) / 2; let som = 0, mid = m[0][0]; for (const x of m) { som += x[1]; if (som >= half) { mid = x[0]; break; } }
  const bij = m.filter(x => Math.abs(1200 * Math.log2(x[0] / mid)) < 5); return bij.reduce((x, y) => x + y[0] * y[1], 0) / bij.reduce((x, y) => x + y[1], 0);
}
/* hoort een nieuwe aanslag: het geluid wordt ineens duidelijk harder */
function maakAanslag() {
  let rij = [], vloer = -60, laatst = -9;
  return (db, t) => {
    vloer = db < vloer ? vloer + (db - vloer) * .3 : vloer + .02;
    rij.push([t, db]); while (rij.length && rij[0][0] < t - .16) rij.shift();
    const eerder = rij.filter(x => x[0] < t - .035); if (!eerder.length) return false;
    const laag = Math.min(...eerder.map(x => x[1]));
    if (db > -58 && db > Math.min(vloer, -30) + 10 && db - laag > 5 && t - laatst > .22) { laatst = t; return true; }
    return false;
  };
}
/* sterren voor spelen op de tel. slagen = [{ goed, af }] met af = seconden naast de tel, of null als er niets klonk.
   De vaste vertraging van het apparaat tellen we niet mee: het gaat om gelijkmatig spelen. */
function telScore(slagen) {
  const af = slagen.filter(Boolean).map(s => s.af).sort((a, b) => a - b); if (af.length < 3) return { sterren: 0, gehoord: af.length };
  const vast = Math.max(-.05, Math.min(.25, af[af.length >> 1]));
  let p = 0, tel = 0, akk = 0;
  slagen.forEach(s => { if (!s) return; const x = Math.abs(s.af - vast), t = x <= .15 ? 1 : x <= .32 ? .5 : 0; tel += t; akk += s.goed ? 1 : 0; p += (s.goed ? .6 : 0) + .4 * t; });
  const deel = p / slagen.length;
  return { sterren: deel >= .85 && akk / slagen.length >= .85 ? 3 : deel >= .6 ? 2 : 1, deel, gehoord: af.length, opTel: tel / slagen.length, akkoord: akk / slagen.length };
}

/* ======================================================================
   Deel 2: het scherm
   ====================================================================== */
const SNAARNAAM = ['E', 'A', 'D', 'G', 'B', 'e'];
const VINGERS = { C: ' rm w ', D: '   wrm' }; // per snaar van dik naar dun; w = wijsvinger, m = middelvinger, r = ringvinger
const TEMPO = [['Rustig', 50], ['Iets sneller', 62], ['Echt tempo', 83]];
/* Volgorde nooit veranderen: de sterren worden op nummer bewaard. Alleen achteraan toevoegen. */
const LESSEN = [
  { soort: 'greep', akk: 'C', naam: 'De C-greep', kort: 'Eerst snaar voor snaar, dan aanslaan' },
  { soort: 'wacht', rij: ['Em', 'C', 'G', 'D'], keer: 2, naam: 'De volgorde', kort: 'Het spel wacht op jou' },
  { soort: 'tel', rij: ['Em', 'C', 'G', 'D'], keer: 3, tempo: 0, naam: 'Op de tel: rustig', kort: 'Eén keer aanslaan per maat' },
  { soort: 'tel', rij: ['Em', 'C', 'G', 'D'], keer: 3, tempo: 1, naam: 'Op de tel: iets sneller', kort: 'Zoals meespelen op 75%' },
  { soort: 'tel', rij: ['Em', 'C', 'G', 'D'], keer: 3, tempo: 2, naam: 'Op de tel: echt tempo', kort: 'Even snel als het liedje' },
  { soort: 'wijs', groepen: [[[5, 7], [5, 8]], [[5, 5], [5, 7]], [[5, 3], [5, 5]], [[5, 2], [5, 3], [5, 2]], [[4, 3], [4, 3], [4, 0]]], naam: 'Het melodietje', kort: 'Noot voor noot, in je eigen tempo' },
  // Mr. Know It All (vanaf nummer 6)
  { soort: 'greep', akk: 'Bm', naam: 'De Bm-greep', kort: 'Eerst snaar voor snaar, dan aanslaan' },
  { soort: 'greep', akk: 'A', naam: 'De A-greep', kort: 'Eerst snaar voor snaar, dan aanslaan' },
  { soort: 'wacht', rij: ['Em', 'G', 'Bm', 'A'], keer: 2, naam: 'De volgorde', kort: 'Voor het couplet en het refrein' },
  { soort: 'tel', rij: ['Em', 'G', 'Bm', 'A'], keer: 4, tempo: 0, bpm: 76, naam: 'Op de tel: rustig', kort: 'Vier tellen per akkoord' },
  { soort: 'tel', rij: ['Em', 'G', 'Bm', 'A'], keer: 4, tempo: 1, bpm: 95, naam: 'Op de tel: iets sneller', kort: 'Zoals meespelen op 75%' },
  { soort: 'tel', rij: ['Em', 'G', 'Bm', 'A'], keer: 4, tempo: 2, bpm: 126, naam: 'Op de tel: echt tempo', kort: 'Even snel als het liedje' },
  { soort: 'wacht', rij: ['G', 'A', 'Bm', 'A', 'G', 'A', 'Em', 'G', 'A'], keer: 1, breek: 4, tip: 'De laatste G en A horen samen in één maat.', naam: 'De bridge', kort: 'Andere volgorde, het spel wacht op jou' },
  { soort: 'wijs', groepen: [[[5, 2], [5, 2], [5, 2], [5, 3], [5, 2], [5, 0]], [[4, 3], [4, 3], [4, 3]]], tips: { 0: 'Gebruik je wijsvinger.', 3: 'Laat je wijsvinger staan.', 6: 'Gebruik je middelvinger.' }, naam: 'Het intro, deel 1', kort: 'Laat je wijsvinger staan' },
  { soort: 'wijs', groepen: [[[4, 3], [4, 3], [4, 3], [5, 0], [4, 3]], [[4, 2], [4, 0], [4, 0], [4, 0]]], tips: { 0: 'Gebruik je middelvinger.', 3: 'Laat je middelvinger staan.', 5: 'Gebruik je wijsvinger.' }, naam: 'Het intro, deel 2', kort: 'Laat je middelvinger staan' },
  { soort: 'tel', kunst: 'heel', tempo: 1, bpm: 95, naam: 'Het hele liedje', kort: 'Op 75%, met de bridge. Duurt 3,5 minuut', demo: 4, delen: [
    { naam: 'Couplet', rij: ['Em', 'G', 'Bm', 'A'], keer: 4 }, { naam: 'Refrein', rij: ['Em', 'G', 'Bm', 'A'], keer: 4 },
    { naam: 'Couplet', rij: ['Em', 'G', 'Bm', 'A'], keer: 3 }, { naam: 'Refrein', rij: ['Em', 'G', 'Bm', 'A'], keer: 4 },
    { naam: 'Bridge', rij: ['G', 'A', 'Bm', 'A', 'G', 'A', 'Em', 'G', 'A'], duur: [4, 4, 4, 4, 4, 4, 4, 2, 2], breek: 4, keer: 1 }, { naam: 'Refrein', rij: ['Em', 'G', 'Bm', 'A'], keer: 4 }] },
];
const LIEDJES = [{ naam: 'Zombie', van: 'The Cranberries', lessen: [0, 1, 2, 3, 4, 5] },
  { naam: 'Mr. Know It All', van: 'Teddy Swims', lessen: [6, 7, 8, 9, 10, 12, 15, 11, 13, 14] }];
const leesGi = t => { const [dag, keer, s, m, b] = String(t || '').split('.'); return { dag: +dag || 0, keer: +keer || 0, s: [...(s || '')].map(x => Math.min(3, +x || 0)), m: m === undefined ? (+keer ? -1 : 0) : +m || 0, b: +b || 0 }; }; // m = verdiende munten (-1: nog van voor de munten), b = hoe vaak vandaag beloond
const giTekst = g => (g.keer || g.dag ? [g.dag, g.keer, g.s.map(x => x || 0).join(''), ...(g.m < 0 ? [] : [g.m, g.b || 0])].join('.') : '');

/* munten: voor elke afgemaakte oefening (een paar keer per dag) en voor elke nieuwe ster */
const MUNT = { klaar: 2, perDag: 5, ster: 3 };
const munten = n => `${n} ${n === 1 ? 'munt' : 'munten'}`;
function verdien(g, nieuweSterren) {
  if (g.dag !== C.dag()) g.b = 0;
  let n = nieuweSterren * MUNT.ster; if (g.b < MUNT.perDag) { n += MUNT.klaar; g.b++; }
  g.m = Math.max(0, g.m) + n; if (n) C.munten(n); return n;
}
/* wie al sterren had voordat er munten waren, krijgt die één keer uitbetaald */
function inhalen(g) {
  if (g.m >= 0) return 0;
  const n = g.s.reduce((a, b) => a + b, 0) * MUNT.ster + Math.min(g.keer, 10) * MUNT.klaar;
  g.m = n; C.munten(n); C.bewaar(); return n;
}

let C = null, mic = null, stap = null, doofTot = 0, opStart = 0; // C = wat het spel meegeeft, mic = de microfoon, stap = wat er nu geoefend wordt
const el = s => C.body.querySelector(s);
const ster = (n, groot = '') => `<span class="gi-sterren ${groot}" role="img" aria-label="${n} van 3 sterren">${[1, 2, 3].map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'aan' : ''}" aria-hidden="true"><path d="M12 2l3 6.6 7.2.8-5.4 4.8 1.6 7.1L12 17.6 5.6 21.3l1.6-7.1L1.8 9.4 9 8.6z"/></svg>`).join('')}</span>`;
const zeg = (t, soort = '') => { const b = el('#gi-zeg'); if (b && (b.textContent !== t || b.dataset.s !== soort)) { b.textContent = t; b.dataset.s = soort; b.className = 'gi-zeg ' + soort; } };

function greepPlaat(naam, wijs = -1) {
  const g = GREPEN[naam][0], v = VINGERS[naam] || '', x = i => 16 + i * 18, y = f => 26 + f * 23;
  let s = `<svg class="gi-greep" viewBox="0 0 122 142" role="img" aria-label="Greep ${naam}: ${[...g].map((c, i) => `${SNAARNAAM[i]} ${c === 'x' ? 'niet spelen' : c === '0' ? 'los' : 'vakje ' + c}`).join(', ')}">`;
  for (let f = 0; f < 5; f++) s += `<line x1="16" x2="106" y1="${y(f)}" y2="${y(f)}" class="${f ? 'fret' : 'top'}"/>`;
  for (let i = 0; i < 6; i++) s += `<line x1="${x(i)}" x2="${x(i)}" y1="26" y2="118" class="snaar ${i === wijs ? 'nu' : ''}" stroke-width="${2.8 - i * .3}"/><text x="${x(i)}" y="136" class="${i === wijs ? 'nu' : ''}">${SNAARNAAM[i]}</text>`;
  [...g].forEach((c, i) => { s += c === 'x' ? `<text x="${x(i)}" y="18" class="kruis">×</text>` : c === '0' ? `<circle cx="${x(i)}" cy="13" r="4.5" class="los"/>` : `<circle cx="${x(i)}" cy="${y(+c - .5)}" r="8.5" class="vinger"/>${(v[i] || ' ') !== ' ' ? `<text x="${x(i)}" y="${y(+c - .5) + 4}" class="letter">${v[i]}</text>` : ''}`; });
  return s + '</svg>';
}
const vingerUitleg = namen => (namen.some(n => VINGERS[n]) ? '<p class="klein gi-midden">w = wijsvinger, m = middelvinger, r = ringvinger. ×&nbsp;=&nbsp;niet&nbsp;spelen, rondje boven = losse snaar.</p>' : '<p class="klein gi-midden">×&nbsp;=&nbsp;niet&nbsp;spelen, rondje boven = losse snaar.</p>');

/* ---------- voordoen: opgenomen gitaarsnaren ---------- */
const SNAAR = {};
function laadSnaren() {
  const a = C.audio(); if (!a) return;
  for (let m = 40; m <= 76; m += 3) if (!(m in SNAAR)) { SNAAR[m] = null; fetch(`assets/snaar_${m}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((j, n) => a.decodeAudioData(b, j, n))).then(b => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < .02) i++; SNAAR[m] = { b, s: i / b.sampleRate }; }).catch(() => { delete SNAAR[m]; }); }
}
let klinkt = [];
function snaar(m, t, vol = .5) {
  const a = C.audio(), k = 40 + 3 * Math.round((m - 40) / 3), o = SNAAR[k]; if (!a || !o) return;
  const s = a.createBufferSource(), g = a.createGain(); s.buffer = o.b; s.playbackRate.value = Math.pow(2, (m - k) / 12); g.gain.value = vol; s.connect(g).connect(a.destination); s.start(t, o.s); klinkt.push(s); s.onended = () => { klinkt = klinkt.filter(x => x !== s); };
}
const stil = () => { klinkt.forEach(s => { try { s.stop(); } catch (e) {} }); klinkt = []; };
function doeVoor(naam, t) { greepNoten(GREPEN[naam][0]).forEach((m, i) => snaar(m, t + i * .025, .32)); }
function tik(t, hoog) { // hoge tik: die filteren we weg bij het luisteren
  const a = C.audio(), o = a.createOscillator(), g = a.createGain(); o.frequency.value = hoog ? 4200 : 3200;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.22, t + .002); g.gain.exponentialRampToValueAtTime(.001, t + .045); o.connect(g).connect(a.destination); o.start(t); o.stop(t + .05);
}

/* ---------- scherm aan houden ---------- */
const RUST = 600; // na 10 minuten zonder spelen of tikken mag het scherm weer gewoon uit
let slot = null, wilAan = false, actief = 0, vraagt = false, slotFout = false, hervat = null;
const nuS = () => performance.now() / 1000;
async function schermAan() {
  if (!wilAan || slot || vraagt || document.hidden) return;
  vraagt = true; let x = null;
  try { x = await navigator.wakeLock.request('screen'); slotFout = false; } catch (e) { slotFout = !document.hidden; }
  vraagt = false;
  if (x && (!wilAan || document.hidden)) { x.release().catch(() => {}); x = null; }
  if (x) { slot = x; x.addEventListener('release', () => { if (slot === x) slot = null; }); }
  const t = C && el('#gi-schermtip'); if (t) t.hidden = !slotFout;
}
function wakker() { wilAan = true; actief = nuS(); schermAan(); }
function schermVrij() { wilAan = false; const x = slot; slot = null; if (x) x.release().catch(() => {}); }
setInterval(() => { if (!C) return; if (!C.open()) { if (wilAan) schermVrij(); return; } if (nuS() - actief > RUST) { if (wilAan) schermVrij(); } else if (wilAan) schermAan(); }, 3000);
document.addEventListener('pointerdown', () => { if (C && C.open()) wakker(); });
document.addEventListener('visibilitychange', () => {
  if (!C || !C.open()) return;
  if (document.hidden) { if (mic) { const h = hervat; stop(); hervat = h; menu(); } } else wakker();
});

/* ---------- microfoon ---------- */
async function micAan() {
  if (mic) return true;
  const a = C.audio(), nr = ++opStart;
  if (!a || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('geen');
  const stroom = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  if (nr !== opStart || !C.open()) { stroom.getTracks().forEach(t => t.stop()); return false; } // intussen weggegaan
  // Een tablet kan bij het aanzetten van de microfoon van samplefrequentie wisselen. Een audiocontext van daarvoor meet of speelt dan te hoog of te laag.
  // Daarom luisteren we met een nieuwe, en maken we ook die voor het afspelen opnieuw als de frequentie veranderd is.
  const o = new (window.AudioContext || window.webkitAudioContext)(); if (o.state === 'suspended') o.resume();
  if (o.sampleRate !== a.sampleRate) C.audioNieuw();
  const bron = o.createMediaStreamSource(stroom), lang = o.createAnalyser(), kort = o.createAnalyser(), l1 = o.createBiquadFilter(), l2 = o.createBiquadFilter(), nul = o.createGain();
  lang.fftSize = 16384; kort.fftSize = 2048; [l1, l2].forEach(l => { l.type = 'lowpass'; l.frequency.value = 900; }); nul.gain.value = 0;
  bron.connect(lang); bron.connect(l1); l1.connect(l2); l2.connect(kort); lang.connect(nul); kort.connect(nul); nul.connect(o.destination);
  mic = { o, stroom, bron, nul, lang, kort, dl: new Float32Array(16384), dk: new Float32Array(2048), aanslag: maakAanslag(), wacht: 0, slagT: 0, laatst: C.audio().currentTime, stemT: 0 };
  stroom.getTracks().forEach(t => t.addEventListener('ended', () => { if (mic && mic.stroom === stroom) { stop(); if (C.open()) menu(); } }));
  mic.klok = setInterval(luister, 20); return true;
}
function micUit() { opStart++; if (!mic) return; clearInterval(mic.klok); mic.stroom.getTracks().forEach(t => t.stop()); try { mic.bron.disconnect(); mic.nul.disconnect(); mic.o.close(); } catch (e) {} mic = null; }
function stop() { stap = null; hervat = null; stil(); micUit(); schermVrij(); }
function luister() {
  if (!C.open() || document.hidden) { const w = C.open(), h = hervat; stop(); if (w) { hervat = h; menu(); } return; }
  if (!stap) return;
  const a = C.audio(), nu = a.currentTime, m = mic;
  m.kort.getFloatTimeDomainData(m.dk); let s = 0; for (const x of m.dk) s += x * x; const db = 10 * Math.log10(s / m.dk.length + 1e-12);
  if (stap.elk) stap.elk(nu, a);
  if (!stap || nu < doofTot) { m.wacht = 0; if (nu < doofTot) m.aanslag = maakAanslag(); return; }
  if (m.aanslag(db, nu)) { m.wacht = m.slagT = nu; m.laatst = nu; actief = nuS(); if (!wilAan) wakker(); if (stap.slag) stap.slag(nu); }
  if (stap && stap.akkoord && m.wacht && nu - m.wacht > .38) { const t = m.wacht; m.wacht = 0; m.lang.getFloatTimeDomainData(m.dl); stap.akkoord(akkoordCijfers(m.dl, m.o.sampleRate), t); }
  if (stap && stap.toon) { m.lang.getFloatTimeDomainData(m.dl); const f = db > -62 && nu - m.slagT > .11 ? toonhoogte(m.dl.subarray(16384 - 4096), m.o.sampleRate) : null; stap.toon(f ? midiVan(f) : null, nu); }
  if (stap && stap.stem && nu - m.stemT > .055) { m.stemT = nu; m.lang.getFloatTimeDomainData(m.dl); const f = db > -66 && nu - m.slagT > .4 ? stemHoogte(m.dl, m.o.sampleRate) : null; if (f) { m.laatst = nu; actief = nuS(); } stap.stem(f, nu, m.slagT); }
  if (stap && !stap.tel && !stap.klaar && nu - m.laatst > 9) { m.laatst = nu; zeg('Ik hoor niets. Speel iets harder of ga dichter bij het apparaat zitten.'); }
}

/* ---------- menu ---------- */
function menu(na = -1) {
  wakker(); stap = null; if (mic) hervat = null; stil(); const g = C.gi(); C.openOefen('De gitaarhoek'); const extra = inhalen(g); C.toonMunten();
  const extraTekst = extra ? `<p class="gi-munt"><img src="assets/munt1.webp" alt=""><b>Je krijgt ${munten(extra)}</b> voor wat je al gespeeld hebt.</p>` : '';
  if (!mic) {
    C.body.innerHTML = `<div class="gi-scherm gi-begin"><img src="assets/bh_gitaar.webp" alt=""><div>${extraTekst}<h3>${hervat ? 'Ga verder waar je was' : 'Pak je gitaar'}</h3><p>${hervat ? 'De microfoon ging uit. Zet hem weer aan, dan begint de oefening opnieuw.' : 'Het spel luistert mee als jij speelt. Daarvoor moet de microfoon aan.'}</p><p class="klein">Het geluid blijft op dit apparaat. Er wordt niets opgenomen.</p>
      <div class="gi-knoppen"><button class="knop knop-oranje" id="gi-mic">Zet de microfoon aan</button><button class="knop knop-licht" id="gi-terug">Naar de boomhut</button></div><p id="gi-zeg" class="gi-zeg" aria-live="polite"></p></div></div>`;
    el('#gi-mic').addEventListener('click', async e => {
      const b = e.currentTarget; b.disabled = true; zeg('Kies in het venster voor toestaan.'); laadSnaren();
      try { if (await micAan()) { const h = hervat; menu(); if (h) h(); } } catch (f) { b.disabled = false; zeg(f && f.name === 'NotAllowedError' ? 'De microfoon mag nog niet aan. Vraag een volwassene om hem toe te staan bij de instellingen van deze site.' : 'Ik kan geen microfoon vinden. Vraag een volwassene om hulp.', 'mis'); }
    });
  } else {
    C.body.innerHTML = `<div class="gi-scherm">${extraTekst}<button class="gi-les gi-stem" id="gi-stem"><b>Stemmen</b><span>Doe dit altijd eerst</span></button>
      <p class="klein">Een oefening afmaken geeft ${MUNT.klaar} munten, tot ${MUNT.perDag} keer per dag. Elke nieuwe ster geeft er ${MUNT.ster}.</p>
      ${LIEDJES.map(l => `<h3>${l.naam} <span class="klein">${l.van}</span></h3><div class="gi-lessen">${l.lessen.map(i => `<button class="gi-les ${i === na ? 'net' : ''}" data-les="${i}"><b>${LESSEN[i].naam}</b><span>${LESSEN[i].kort}</span>${ster(g.s[i] || 0)}</button>`).join('')}</div>`).join('')}
      <div class="gi-knoppen"><button class="knop knop-licht" id="gi-terug">Naar de boomhut</button></div></div>`;
    el('#gi-stem').addEventListener('click', stemmen);
    C.body.querySelectorAll('[data-les]').forEach(b => b.addEventListener('click', () => les(+b.dataset.les)));
  }
  el('#gi-terug').addEventListener('click', () => { stop(); C.terug(); });
  C.body.parentElement.scrollTop = 0; const net = el('.gi-les.net'); if (net) net.scrollIntoView({ block: 'center' });
}
const TIPSCHERM = () => `<p id="gi-schermtip" class="klein gi-midden" ${slotFout ? '' : 'hidden'}>Dit apparaat laat het scherm toch uitgaan. Zet de schermtijd bij de instellingen langer.</p>`;
const les = i => ({ greep: lesGreep, wacht: lesWacht, tel: lesTel, wijs: lesWijs })[LESSEN[i].soort](i, hervat = () => les(i));
const onder = (extra = '') => `<p id="gi-zeg" class="gi-zeg" aria-live="polite"></p><div class="gi-knoppen">${extra}<button class="knop knop-licht" id="gi-menu">Terug</button></div>`;
function kader(titel, html, extra) { C.openOefen(titel); C.body.innerHTML = `<div class="gi-scherm">${html}${onder(extra)}${TIPSCHERM()}</div>`; wakker(); el('#gi-menu').addEventListener('click', () => menu()); C.body.parentElement.scrollTop = 0; if (mic) { mic.laatst = C.audio().currentTime; mic.wacht = 0; } }

/* ---------- stemmen ---------- */
const SNAARZIN = ['de dikste snaar, E', 'snaar A', 'snaar D', 'snaar G', 'snaar B', 'de dunste snaar, e'];
const STEM_OK = 5; // honderdsten van een halve toon
/* welke snaar horen we? c = afwijking van de gevraagde snaar, ander = nummer van een andere losse snaar */
function stemOordeel(hoogte, nr) {
  let c = (midiVan(hoogte) - SNAREN[nr]) * 100;
  if (Math.abs(c - 1200) < 250) c -= 1200; // de boventoon van dezelfde snaar; een octaaf hoger zit geen andere losse snaar
  if (Math.abs(c) <= 250) return { c, ander: -1 };
  return { c, ander: SNAREN.findIndex((m, i) => i !== nr && Math.abs((midiVan(hoogte) - m) * 100) < 120) };
}
function stemmen() {
  hervat = stemmen;
  let nr = 0, goed = 0, rij = [], klaar = new Set(), wissel = 0, sinds = 0, ronde = 1, eerste = true, gedraaid = false, vreemd = 0;
  kader('Stemmen', `<p class="gi-midden"><b id="gi-welke"></b></p><div class="gi-meter" aria-hidden="true"><i class="midden"></i><i class="wijzer weg" id="gi-wijzer"></i></div><div class="gi-lh" aria-hidden="true"><span>te laag</span><span>goed</span><span>te hoog</span></div>
    <p class="klein gi-midden" id="gi-hz"></p>
    <div class="gi-snaren">${SNAARNAAM.map((n, i) => `<button class="gi-snaar" data-snaar="${i}" aria-label="${SNAARZIN[i]}">${n}</button>`).join('')}</div>`, '<button class="knop knop-licht" id="gi-hoor">Luister</button>');
  const doel = f => { el('#gi-hz').textContent = `${f ? `Gehoord: ${f.toFixed(1).replace('.', ',')} Hz. ` : ''}Goed is ${hz(SNAREN[nr]).toFixed(1).replace('.', ',')} Hz.`; };
  const zet = i => { nr = i; goed = vreemd = 0; rij = []; wissel = 0; eerste = true; sinds = C.audio().currentTime; el('#gi-welke').textContent = `Speel ${SNAARZIN[i]}`; C.body.querySelectorAll('[data-snaar]').forEach(b => { const k = +b.dataset.snaar; b.setAttribute('aria-pressed', k === i); b.classList.toggle('klaar', klaar.has(k)); }); el('#gi-wijzer').style.left = '50%'; el('#gi-wijzer').className = 'wijzer weg'; doel(); };
  const LEG = 'Speel alleen deze snaar. Leg je hand zacht op de andere.';
  const meet = (f, nu, slagT) => {
    if (wissel) { if (nu <= wissel) return; const v = [1, 2, 3, 4, 5].map(k => (nr + k) % 6).find(k => !klaar.has(k)); 
      if (v !== undefined) { zet(v); zeg('Mooi. Nu de volgende snaar.', 'goed'); }
      else if (ronde === 1 && gedraaid) { ronde = 2; klaar.clear(); zet(0); zeg('Draaien verandert ook de andere snaren. Speel ze nog één keer na.'); }
      else { wissel = 0; stap = { klaar: true }; hervat = null; zeg('Je gitaar is gestemd. Je kunt gaan spelen.', 'goed'); }
      return; }
    const w = el('#gi-wijzer');
    if (!f) { rij = []; goed = vreemd = 0; w.classList.add('weg'); return; }
    const { c: ruw, ander } = stemOordeel(f, nr);
    if (Math.abs(ruw) > 250) { // pas iets zeggen na een nieuwe aanslag: de vorige snaar kan nog naklinken
      goed = 0; rij = []; w.classList.add('weg'); if (slagT < sinds || ++vreemd < 5) return;
      zeg(ander >= 0 ? `Ik hoor ${SNAARZIN[ander]}. Speel ${SNAARZIN[nr]}.` : `Ik herken deze snaar niet. ${LEG} Lukt het niet? Vraag een volwassene.`); return;
    }
    vreemd = 0; rij.push(ruw); if (rij.length > 7) rij.shift(); if (rij.length < 4) return;
    const c = [...rij].sort((a, b) => a - b)[rij.length >> 1], vast = Math.max(...rij) - Math.min(...rij) < 12, ok = Math.abs(c) <= STEM_OK;
    w.classList.remove('weg'); w.style.left = 50 + Math.sign(c) * Math.min(46, Math.abs(c) * (Math.abs(c) <= 20 ? 1 : .35) + (Math.abs(c) <= 20 ? 0 : 13)) + '%'; w.classList.toggle('ok', ok); doel(hz(SNAREN[nr] + c / 100));
    if (vast && eerste) { eerste = false; if (Math.abs(c) > 20) gedraaid = true; }
    if (ok && vast) { if (++goed >= 9) { klaar.add(nr); C.body.querySelector(`[data-snaar="${nr}"]`).classList.add('klaar'); zeg('Deze snaar is goed.', 'goed'); wissel = nu + 1.1; } else zeg('Goed zo. Laat hem nog even klinken.'); return; }
    goed = 0; if (!vast) return;
    zeg(c < 0 ? `${c < -60 ? 'Veel te laag' : c < -20 ? 'Te laag' : 'Een klein beetje te laag'}. Draai de snaar iets strakker.` : `${c > 60 ? 'Veel te hoog' : c > 20 ? 'Te hoog' : 'Een klein beetje te hoog'}. Draai de snaar iets losser.`);
  };
  const begin = () => { stap = { stem: meet }; };
  C.body.querySelectorAll('[data-snaar]').forEach(b => b.addEventListener('click', () => { klaar.delete(+b.dataset.snaar); zet(+b.dataset.snaar); zeg(LEG); begin(); }));
  el('#gi-hoor').addEventListener('click', () => { const t = C.audio().currentTime; stil(); snaar(SNAREN[nr], t + .03, .7); doofTot = t + 2.6; });
  zet(0); zeg(`${LEG} Vraag hulp bij het draaien.`); begin();
}

/* ---------- uitslag ---------- */
function uitslag(i, sterren, tip, kop = 'Ik heb je niet goed gehoord') {
  hervat = null;
  const g = C.gi(), oud = g.s[i] || 0; stap = null; stil();
  let loon = 0;
  if (sterren) { inhalen(g); loon = verdien(g, Math.max(0, sterren - oud)); while (g.s.length < i) g.s.push(0); g.s[i] = Math.max(oud, sterren); g.dag = C.dag(); g.keer++; C.bewaar(); C.toonMunten(); }
  const volg = LIEDJES.find(l => l.lessen.includes(i)).lessen, v = volg[volg.indexOf(i) + 1];
  kader(LESSEN[i].naam, `<div class="gi-uitslag">${ster(sterren, 'groot')}<h3>${!sterren ? kop : sterren > oud ? (oud ? 'Je hebt meer sterren dan eerst' : 'Mooi gespeeld') : sterren === 3 ? 'Weer drie sterren' : 'Goed geoefend'}</h3>${loon ? `<p class="gi-munt"><img src="assets/munt1.webp" alt=""><b>Je verdient ${munten(loon)}</b></p>` : sterren ? '<p class="klein">Vandaag krijg je alleen nog munten voor nieuwe sterren. Morgen weer voor elke oefening.</p>' : ''}<p>${tip}</p>${oud > sterren && sterren ? `<p class="klein">Je beste score blijft staan: ${oud} sterren.</p>` : ''}</div>`,
    `<button class="knop knop-oranje" id="gi-weer">Nog een keer</button>${sterren >= 2 && v !== undefined ? '<button class="knop knop-groen" id="gi-volgende">Volgende stap</button>' : ''}`);
  el('#gi-weer').addEventListener('click', () => les(i)); const b = el('#gi-volgende'); if (b) b.addEventListener('click', () => les(v));
  el('#gi-menu').replaceWith(Object.assign(document.createElement('button'), { className: 'knop knop-licht', id: 'gi-menu', textContent: 'Terug', onclick: () => menu(i) }));
}
const perKeer = (goed, n) => (goed / n >= .75 ? 3 : goed / n >= .4 ? 2 : 1);
const TIP = { Em: 'Bij Em sla je alle snaren aan.', C: 'Bij C zet je de ringvinger vlak bij het streepje.', G: 'Bij G sla je alleen de vier dunste snaren aan.', D: 'Bij D sla je alleen de vier dunste snaren aan.', Bm: 'Bij Bm sla je alleen de vier dunste snaren aan.', A: 'Bij A sla je de dikste snaar niet aan.' };
function watMis(cijfers, wil) {
  const [b, x] = Object.entries(cijfers).sort((p, q) => q[1] - p[1])[0];
  if (x < AK_MIN) return 'Dit hoorde ik niet goed. Sla rustig aan en laat het klinken.';
  return b === 'open' ? 'Ik hoor losse snaren. Duw je vingers iets steviger aan.' : b !== wil && LESSEN.some(l => (l.rij || []).includes(b)) ? `Dit lijkt op ${b}. Speel nu ${wil}.` : `Bijna. ${TIP[wil] || 'Kijk nog eens naar de greep.'}`;
}
const stippen = (n, breek = 0) => `<div class="gi-stippen" aria-hidden="true">${Array.from({ length: n }, (_, j) => `<i class="${breek && j && j % breek === 0 && n - j > 1 ? 'gat' : ''}"></i>`).join('')}</div>`;
const stip = (j, k) => { const s = C.body.querySelectorAll('.gi-stippen i'); if (s[j]) s[j].classList.add(k); };
/* gemeenschappelijk voor alle oefeningen waarbij het spel wacht */
function wachtLes(i, n, teken) {
  const w = { j: 0, eerste: 0, over: 0, mis: false, wacht: 0 };
  w.goed = (tekst, over) => { if (w.wacht) return; if (over) w.over++; if (!w.mis && !over) w.eerste++; stip(w.j, w.mis || over ? 'half' : 'goed'); zeg(tekst, over ? '' : 'goed'); w.wacht = C.audio().currentTime + (over ? .1 : .7); };
  w.elk = nu => { if (w.wacht && nu > w.wacht) { w.wacht = 0; w.mis = false; w.j++; if (w.j >= n) w.over > n / 2 ? uitslag(i, 0, 'Speel hem nog eens en sla minder over. Dan verdien je sterren en munten.', 'Je hebt veel overgeslagen') : uitslag(i, perKeer(w.eerste, n), w.eerste === n ? 'Alles ging in één keer goed.' : 'Speel het nog eens. Steeds vaker in één keer goed, dat is het doel.'); else teken(w.j); } };
  el('#gi-over').addEventListener('click', () => { stil(); w.goed('We gaan verder.', true); });
  return w;
}
const HULP = '<button class="knop knop-licht" id="gi-hoor">Luister</button><button class="knop knop-licht" id="gi-over">Sla over</button>';
const hoor = f => el('#gi-hoor').addEventListener('click', () => { const t = C.audio().currentTime; stil(); f(t + .03); doofTot = t + 2.3; });

function lesGreep(i) {
  const l = LESSEN[i], g = GREPEN[l.akk][0], los = [0, 1, 2, 3, 4, 5].filter(s => g[s] !== 'x'), n = los.length + 4;
  kader(l.naam, `<div class="gi-les1"><div id="gi-plaat"></div><div><h3 id="gi-doe"></h3>${stippen(n, los.length)}</div></div>${vingerUitleg([l.akk])}`, HULP);
  let slag = false, reeks = 0, fout = 0, vorig = 0;
  const teken = j => { const s = los[j]; slag = false; reeks = fout = 0; el('#gi-plaat').innerHTML = greepPlaat(l.akk, s ?? -1); el('#gi-doe').textContent = s === undefined ? `Sla nu ${l.akk} aan` : `Laat je vingers staan. Speel snaar ${SNAARNAAM[s]}`; };
  const w = wachtLes(i, n, teken);
  hoor(t => (w.j < los.length ? snaar(SNAREN[los[w.j]] + +g[los[w.j]], t, .7) : doeVoor(l.akk, t)));
  teken(0); zeg('Zet eerst je vingers neer. Speel daarna.');
  stap = { elk: w.elk, slag: () => { slag = true; reeks = fout = 0; },
    toon: m => { if (w.wacht || !slag || w.j >= los.length) return; if (m === null) return; const s = los[w.j], wil = SNAREN[s] + +g[s];
      if (Math.abs(m - wil) < .5) { fout = 0; if (++reeks >= 3) w.goed('Die klinkt goed.'); } else { reeks = 0; if (Math.round(m) !== vorig) { vorig = Math.round(m); fout = 0; } if (++fout === 6) { w.mis = true; zeg(+g[s] && Math.abs(m - SNAREN[s]) < .5 ? 'Ik hoor de losse snaar. Duw je vinger iets steviger aan.' : `Dit is een andere toon. Zoek snaar ${SNAARNAAM[s]}.`, 'mis'); } } },
    akkoord: c => { if (w.wacht || w.j < los.length) return; if (akkoordGoed(c, l.akk)) w.goed(`Dat is ${l.akk}. Haal je vingers los en zet ze opnieuw neer.`); else { w.mis = true; zeg(watMis(c, l.akk), 'mis'); } } };
}
function lesWacht(i) {
  const l = LESSEN[i], rij = Array.from({ length: l.keer }, () => l.rij).flat();
  kader(l.naam, `<div class="gi-duo"><div id="gi-nu"></div><div id="gi-straks"></div></div>${stippen(rij.length, l.breek || l.rij.length)}${l.tip ? `<p class="gi-midden">${l.tip}</p>` : ''}${vingerUitleg(l.rij)}`, HULP);
  const teken = j => duo(rij[j], rij[j + 1]), w = wachtLes(i, rij.length, teken);
  hoor(t => doeVoor(rij[w.j], t)); teken(0); zeg('Sla één keer aan. Neem rustig de tijd.');
  stap = { elk: w.elk, akkoord: c => { if (w.wacht) return; const wil = rij[w.j]; if (akkoordGoed(c, wil)) w.goed(`Dat is ${wil}.`); else { w.mis = true; zeg(watMis(c, wil), 'mis'); } } };
}
function duo(nu, straks) { el('#gi-nu').innerHTML = `<small>Nu</small><b>${nu}</b>${greepPlaat(nu)}`; el('#gi-straks').innerHTML = straks ? `<small>Straks</small><b>${straks}</b>${greepPlaat(straks)}` : '<small>Straks</small><b>Klaar</b>'; }
function lesTel(i) {
  const l = LESSEN[i], b = 60 / (l.bpm || TEMPO[l.tempo][1]), delen = l.delen || [{ rij: l.rij, keer: l.keer }], noten = []; let s = 0;
  delen.forEach((d, dn) => { d.van = noten.length; for (let k = 1; k <= d.keer; k++) d.rij.forEach((ak, x) => { const duur = d.duur ? d.duur[x] : 4; noten.push({ ak, s, duur, dn, k }); s += duur; }); d.n = noten.length - d.van; });
  const demo = l.delen ? [delen[l.demo].van, delen[l.demo].van + delen[l.demo].n] : [0, l.rij.length];
  kader(l.naam, `${l.delen ? '<h3 id="gi-deel" class="gi-midden"></h3>' : ''}<div class="gi-duo"><div id="gi-nu"></div><div id="gi-straks"></div></div><div class="gi-tel" id="gi-tel" aria-hidden="true">${[1, 2, 3, 4].map(x => `<i>${x}</i>`).join('')}</div><div id="gi-bol"></div>`,
    `<button class="knop knop-oranje" id="gi-start">Start</button><button class="knop knop-licht" id="gi-hoor">${l.delen ? `Luister naar de ${delen[l.demo].naam.toLowerCase()}` : 'Luister eerst'}</button>`);
  let dn = -1, slagen = [];
  const merk = (y, k) => { const o = noten[y]; if (o.dn !== dn) return; const e = C.body.querySelectorAll('.gi-stippen i')[y - delen[dn].van]; if (e) { e.classList.remove('goed', 'half', 'mis'); e.classList.add(k); } };
  const toonNoot = (y, tot = noten.length) => {
    const o = noten[y], d = delen[o.dn], v = noten[y + 1];
    if (o.dn !== dn) { dn = o.dn; el('#gi-bol').innerHTML = stippen(d.n, d.breek || d.rij.length); }
    if (l.delen) el('#gi-deel').textContent = d.naam + (d.keer > 1 ? `, keer ${o.k} van ${d.keer}` : '');
    duo(o.ak, y + 1 < tot ? v.ak : null);
  };
  toonNoot(0); zeg('Sla aan bij tel 1 en laat klinken. Je krijgt eerst vier tikken vooraf.');
  const begin = voor => {
    const a = C.audio(), t0 = a.currentTime + .15 + 4 * b, [van, tot] = voor ? demo : [0, noten.length], nul = noten[van].s, duur = noten[tot - 1].s + noten[tot - 1].duur - nul, begint = new Map(noten.slice(van, tot).map(o => [o.s - nul, o.ak])), foutAk = {};
    const tijd = y => t0 + (noten[y].s - nul) * b; let gepland = -4, nr = -1, tel = 9, gemist = van; stil(); slagen = new Array(noten.length).fill(null);
    if (mic) { mic.wacht = 0; mic.aanslag = maakAanslag(); }
    doofTot = voor ? t0 + duur * b + 1 : 0; dn = -1; toonNoot(van, tot);
    el('#gi-start').hidden = true; el('#gi-hoor').hidden = true; zeg(voor ? 'Luister en kijk mee.' : 'Klaar? Tel mee.');
    stap = { tel: true, elk: nu => {
      while (gepland < duur && t0 + gepland * b < nu + .12) { const t = Math.max(nu, t0 + gepland * b); tik(t, gepland % 4 === 0); if (voor && begint.has(gepland)) doeVoor(begint.get(gepland), t); gepland++; }
      const k = Math.floor((nu - t0) / b), q = ((k % 4) + 4) % 4;
      if (k >= -4 && k < duur && k !== tel) { tel = k; [...el('#gi-tel').children].forEach((x, y) => x.classList.toggle('nu', y === q)); }
      if (k >= 0 && k < duur) { let y = Math.max(van, nr); while (y + 1 < tot && noten[y + 1].s - nul <= k) y++; if (y !== nr) { nr = y; toonNoot(y, tot); const half = noten[y].duur < 4 || (noten[y + 1] && noten[y + 1].duur < 4); zeg(half ? 'Let op: G op tel 1 en A op tel 3.' : voor ? 'Luister en kijk mee.' : 'Sla aan bij tel 1.'); } }
      if (!voor) while (gemist < tot && nu > tijd(gemist) + (noten[gemist].duur - 1) * b) { if (!slagen[gemist]) merk(gemist, 'mis'); gemist++; }
      if (nu > t0 + duur * b + (voor ? .2 : -.3 * b)) { if (voor) lesTel(i); else klaar(); }
    }, akkoord: (c, t) => {
      if (voor) return; let x = -1; for (let y = Math.max(0, nr - 1); y < Math.min(noten.length, nr + 3); y++) if (x < 0 || Math.abs(t - tijd(y)) < Math.abs(t - tijd(x))) x = y;
      const af = t - tijd(x); if (Math.abs(af) > 2 * b) return;
      const goed = akkoordGoed(c, noten[x].ak), o = slagen[x]; if (o && (o.goed && !goed || o.goed === goed && Math.abs(o.af) <= Math.abs(af))) return;
      slagen[x] = { goed, af }; merk(x, goed ? 'goed' : 'half');
    } };
    const klaar = () => {
      const r = telScore(slagen); slagen.forEach((s, y) => { if (!s || !s.goed) foutAk[noten[y].ak] = (foutAk[noten[y].ak] || 0) + 1; }); const erg = Object.entries(foutAk).sort((p, q) => q[1] - p[1])[0];
      const lastig = l.delen ? ['Couplet', 'Refrein', 'Bridge'].map(n => { const v = slagen.filter((_, y) => delen[noten[y].dn].naam === n); return [n, v.filter(s => s && s.goed).length / v.length]; }).sort((p, q) => p[1] - q[1])[0] : null;
      uitslag(i, lastig && lastig[1] < .5 ? Math.min(2, r.sterren) : r.sterren, !r.sterren ? 'Ga dichter bij het apparaat zitten en speel iets harder.' : lastig && lastig[1] < .8 ? `${lastig[0] === 'Bridge' ? 'De bridge' : 'Het ' + lastig[0].toLowerCase()} was het lastigst. Oefen dat stuk nog eens los.` : r.akkoord < .8 && erg ? `Oefen de wissel naar ${erg[0]} nog eens los. ${TIP[erg[0]] || ''}` : r.opTel < .8 ? 'De akkoorden zijn goed. Tel hardop mee, dan kom je beter op tel 1.' : l.delen ? 'Je hebt het hele liedje uitgespeeld. De akkoorden klinken goed en je blijft mooi op de tel.' : 'Je akkoorden klinken goed en je blijft mooi op de tel.');
    };
  };
  el('#gi-start').addEventListener('click', () => begin(false)); el('#gi-hoor').addEventListener('click', () => begin(true)); stap = null;
}
function lesWijs(i) {
  const l = LESSEN[i], noten = l.groepen.flat(), midi = ([s, f]) => SNAREN[s] + f; let x = 34, plek = [];
  l.groepen.forEach(g => { g.forEach(() => { plek.push(x); x += 23; }); x += 8; });
  const y = s => 14 + (5 - s) * 17;
  kader(l.naam, `<h3 id="gi-doe" class="gi-midden"></h3>${l.tips ? '<p id="gi-vinger" class="gi-midden gi-vinger"></p>' : ''}<svg class="gi-tab" viewBox="0 0 ${x + 2} 114" role="img" aria-label="De noten van het melodietje">${SNAARNAAM.map((n, s) => `<text x="9" y="${y(s) + 4}" class="naam">${n}</text><line x1="20" x2="${x - 4}" y1="${y(s)}" y2="${y(s)}"/>`).join('')}${noten.map(([s, f], j) => `<g data-noot="${j}"><circle cx="${plek[j]}" cy="${y(s)}" r="10"/><text x="${plek[j]}" y="${y(s) + 5}">${f}</text></g>`).join('')}</svg><p class="klein gi-midden">Het getal is het vakje. 0 is een losse snaar.</p>`, HULP);
  let slag = false, reeks = 0, fout = 0, vorig = 0;
  const teken = j => { slag = false; reeks = fout = 0; const [s, f] = noten[j]; el('#gi-doe').textContent = `Snaar ${SNAARNAAM[s]}, ${f ? 'vakje ' + f : 'los'}`; if (l.tips) el('#gi-vinger').textContent = l.tips[j] || ''; C.body.querySelectorAll('[data-noot]').forEach((g, k) => g.setAttribute('class', k < j ? 'klaar' : k === j ? 'nu' : '')); };
  const w = wachtLes(i, noten.length, teken), goedWas = w.goed; w.goed = (t, o) => { goedWas(t, o); w.wacht = Math.min(w.wacht, C.audio().currentTime + .12); };
  el('#gi-hoor').addEventListener('click', () => { const t = C.audio().currentTime; stil(); let q = t + .05; const m = l.groepen.flat(); let k = 0; l.groepen.forEach(g => { g.forEach(() => { snaar(midi(m[k++]), q, .6); q += .42; }); q += .25; }); doofTot = q + 1.2; });
  teken(0); zeg('Speel de noot die oplicht.');
  stap = { elk: w.elk, slag: () => { slag = true; reeks = fout = 0; }, toon: m => {
    if (w.wacht || !slag || m === null) return; const wil = midi(noten[w.j]), [s] = noten[w.j];
    if (Math.abs(m - wil) < .5) { fout = 0; if (++reeks >= 3) w.goed('Goed.'); }
    else { reeks = 0; if (Math.round(m) !== vorig) { vorig = Math.round(m); fout = 0; } if (++fout === 6) { w.mis = true; const f = Math.round(m) - SNAREN[s]; zeg(f >= 0 && f <= 12 ? `Dat klinkt als ${f ? 'vakje ' + f : 'de losse snaar'}. Zoek ${noten[w.j][1] ? 'vakje ' + noten[w.j][1] : 'de losse snaar'}.` : `Dit is een andere snaar. Zoek snaar ${SNAARNAAM[s]}.`, 'mis'); } }
  } };
}
function open(ctx) { C = ctx; menu(); }
/* ---------- ouderscherm: in gewone taal, zonder grepen en noten ---------- */
const TRAP = ['Losse stukjes', 'Achter elkaar', 'Langzaam in de maat', 'Bijna op snelheid', 'Op echte snelheid'];
const KUNST = [['greep', 'Vingers goed neerzetten', 'Klinkt het helder als hij zijn vingers neerzet?'], ['wacht', 'Vingers verplaatsen', 'Kan hij van het ene naar het andere akkoord, als hij de tijd krijgt?'],
  ['tel', 'In de maat spelen', 'Kan hij wisselen terwijl het tempo doorloopt?'], ['heel', 'Het hele liedje uitspelen', 'Houdt hij het vol van begin tot eind? Dit gaat op driekwart van de snelheid.'], ['wijs', 'Een melodie spelen', 'Speelt hij de juiste tonen na elkaar?']];
const HULPVRAAG = { greep: 'Vraag hem één akkoord heel rustig te laten horen. Het hoeft niet snel, wel helder.', wacht: 'Vraag hem de akkoorden na elkaar te spelen. Pauzes ertussen zijn prima.',
  tel: 'Klap of tel rustig mee tot vier, steeds opnieuw. Hij slaat aan bij elke één.', heel: 'Laat hem het hele liedje aan jou voorspelen. Doorspelen na een foutje is ook knap.', wijs: 'Vraag hem het melodietje te laten horen en zing of neurie mee.' };
const oordeel = x => (!x ? 'nog niet gedaan' : x < .4 ? 'net begonnen' : x < .8 ? 'gaat al goed' : 'lukt goed');
function stand(l, s) {
  const st = i => s[i] || 0, soortVan = i => LESSEN[i].kunst || LESSEN[i].soort, van = soort => l.lessen.filter(i => soortVan(i) === soort), kan = i => i !== undefined && st(i) >= 2;
  const tel = van('tel').filter(kan).map(i => LESSEN[i].tempo), trap = tel.length ? 3 + Math.max(...tel) : van('wacht').some(kan) ? 2 : l.lessen.some(st) ? 1 : 0;
  return { trap, volgende: l.lessen.find(i => st(i) < 2) ?? l.lessen.find(i => st(i) < 3), kunst: KUNST.filter(k => van(k[0]).length).map(([soort, naam, vraag]) => { const v = van(soort); return { naam, vraag, deel: v.reduce((a, i) => a + st(i), 0) / (3 * v.length) }; }) };
}
function ouderTekst(tekst, naam, datum) {
  const g = leesGi(tekst); if (!g.keer) return `<p>${naam} heeft hier nog niet geoefend. Tik in de boomhut op de gitaar om te beginnen.</p>`;
  const zin = [`${naam} heeft dit liedje nog niet geoefend.`, `${naam} oefent de losse stukjes van het liedje. Achter elkaar spelen is de volgende stap.`, `${naam} kan de begeleiding achter elkaar spelen als hij zelf de tijd mag nemen. In de maat blijven is de volgende stap.`,
    `${naam} speelt de begeleiding in de maat, op ruim de helft van de echte snelheid.`, `${naam} speelt de begeleiding in de maat, op driekwart van de echte snelheid.`, `${naam} speelt de begeleiding in de maat, op de echte snelheid van het liedje.`];
  return LIEDJES.map(l => {
    const o = stand(l, g.s), v = o.volgende; if (!o.trap) return `<p><b>${l.naam}</b><br>${zin[0]}</p>`;
    return `<p><b>${l.naam}: stap ${o.trap} van ${TRAP.length}</b><br>${zin[o.trap]}</p>
      <ol class="gi-trap">${TRAP.map((t, i) => `<li class="${i < o.trap ? 'af' : ''} ${i === o.trap - 1 ? 'hier' : ''}" ${i === o.trap - 1 ? 'aria-current="step"' : ''}>${t}</li>`).join('')}</ol>
      <ul class="gi-kunst">${o.kunst.map(k => `<li><div><b>${k.naam}</b><span>${oordeel(k.deel)}</span></div><div class="gi-balk" aria-hidden="true"><i style="width:${Math.round(k.deel * 100)}%"></i></div><p class="klein">${k.vraag}</p></li>`).join('')}</ul>
      ${v === undefined ? '<p>Alle oefeningen van dit liedje gaan goed.</p>' : `<p><b>Zo kun je helpen:</b> ${HULPVRAAG[LESSEN[v].kunst || LESSEN[v].soort]}</p>`}`;
  }).join('') + `<p>${naam} heeft <b>${g.keer} keer</b> een oefening afgemaakt, het laatst op ${datum(g.dag)}.${g.m > 0 ? ` Daarmee verdiende hij <b>${munten(g.m)}</b>.` : ''}</p>
    <p class="klein">Dit is zijn beste resultaat per oefening. Het gaat alleen over de liedjes in het spel en vergelijkt hem niet met andere kinderen.</p>`;
}
window.MV_GITAAR = { hz, midiVan, SNAREN, GREPEN, greepNoten, akkoordCijfers, akkoordGoed, toonhoogte, stemHoogte, stemOordeel, maakAanslag, telScore, open, stop: () => { if (C) stop(); }, leesGi, giTekst, ouderTekst, toestand: () => ({ mic: !!mic, bezig: !!stap, schermAan: !!slot, tempo: mic && [mic.o.sampleRate, C.audio().sampleRate] }) };
})();
