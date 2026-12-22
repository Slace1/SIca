// Moteur sonore de démonstration : chaque morceau est joué en direct par le navigateur (Web Audio).
const BPM = { House: 124, Techno: 134, "Lo-fi": 78, "Future bass": 150, Trap: 142, Ambient: 64, "Drum and bass": 174 };
let ac, out, an, noise, timer, cur = null, el = null;
const buf = new Uint8Array(128);
const abonnes = new Set();
export const suivre = (f) => { abonnes.add(f); return () => abonnes.delete(f); };
const prevenir = () => abonnes.forEach((f) => f(cur?.post.id || null));

function init() {
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createGain(); an = ac.createAnalyser(); an.fftSize = 256;
    out.connect(ac.createDynamicsCompressor()).connect(an).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
const env = (g, t, a, p, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
function osc(b, ty, f, t, p, d, a = .005, lp, f2) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = ty; o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .6); env(g, t, a, p, d); let n = o;
    if (lp) { const q = ac.createBiquadFilter(); q.type = "lowpass"; q.frequency.value = lp; q.Q.value = 4; o.connect(q); n = q; }
    n.connect(g).connect(b); o.start(t); o.stop(t + a + d + .05);
}
function bruit(b, t, p, d, hp) {
    const s = ac.createBufferSource(), g = ac.createGain(), q = ac.createBiquadFilter(); s.buffer = noise; q.type = "highpass"; q.frequency.value = hp;
    env(g, t, .001, p, d); s.connect(q).connect(g).connect(b); s.start(t, Math.random() * .5); s.stop(t + d + .05);
}
export const duree = (p) => (p.url ? el?.duration || 0 : (60 / BPM[p.genre] / 4) * 16 * 32);
export const position = () => (!cur ? 0 : el ? el.currentTime : (ac.currentTime - cur.t0) % duree(cur.post));
export const niveaux = () => { if (!an || !cur) return null; an.getByteFrequencyData(buf); return buf; };

export function stop() {
    clearInterval(timer); if (el) { el.pause(); el = null; }
    if (cur) { const b = cur.b; b.gain.setTargetAtTime(0, ac.currentTime, .03); setTimeout(() => b.disconnect(), 400); }
    cur = null; prevenir();
}
export function jouer(post) {
    init(); ac.resume(); if (cur?.post.id === post.id) return stop(); stop();
    const b = ac.createGain(); b.gain.value = .55; b.connect(out); cur = { post, b, t0: ac.currentTime }; prevenir();
    if (post.url) { el = new Audio(post.url); el.loop = true; ac.createMediaElementSource(el).connect(b); el.play().catch(stop); return; }
    timer = sequence(post, b);
}

/* --- plusieurs sons à la fois : le courant et le ciel mélangent des voix indépendantes --- */
// voix(post, depuis) : volume(v), timbre(0 à 1), position(), couper()
export function voix(post, depuis = 0) {
    init(); ac.resume(); const b = ac.createGain(), f = ac.createBiquadFilter(), D = () => duree(post) || 1e9; b.gain.value = 0; f.type = "lowpass"; f.frequency.value = 900; b.connect(f).connect(out);
    const pas = post.url ? 0 : 60 / BPM[post.genre] / 4, i0 = pas ? Math.floor(depuis / pas) : 0, t0 = ac.currentTime - (pas ? i0 * pas : 0); let id = 0, a = null;
    if (post.url) { a = new Audio(post.url); a.loop = true; ac.createMediaElementSource(a).connect(b); a.currentTime = depuis; a.play().catch(() => { }); } else id = sequence(post, b, i0);
    return { post, volume: (v, d = .12) => b.gain.setTargetAtTime(v * .55, ac.currentTime, d), timbre: (k, d = .1) => f.frequency.setTargetAtTime(420 * 2 ** (k * 5.4), ac.currentTime, d), position: () => (a ? a.currentTime : (ac.currentTime - t0) % D()), couper: (d = .15) => { clearInterval(id); b.gain.setTargetAtTime(0, ac.currentTime, d); setTimeout(() => { a?.pause(); b.disconnect(); f.disconnect(); }, d * 6000); } };
}
// boucles des duos : couches = [{ k: "beat" | "bass" | "keys", s: [16 pas], r: racine }]
export function boucle(couches, bpm = 100, surPas) {
    init(); ac.resume(); const b = ac.createGain(); b.gain.value = .6; b.connect(out); const pas = 60 / bpm / 4; let i = 0, t = ac.currentTime + .08;
    const id = setInterval(() => { while (t < ac.currentTime + .18) { const s = i % 16; for (const c of couches()) { const v = c.s[s]; if (!v) continue; if (c.k === "beat") { if (v & 1) osc(b, "sine", 150, t, .9, .25, .001, 0, 44); if (v & 2) { bruit(b, t, .35, .13, 1500); osc(b, "triangle", 190, t, .2, .1); } if (v & 4) bruit(b, t, .12, .05, 8000); } if (c.k === "bass") osc(b, "sawtooth", hz(33 + v), t, .3, .28, .005, 620); if (c.k === "keys") { osc(b, "triangle", hz(57 + v), t, .16, .7, .006, 2600); osc(b, "sine", hz(69 + v), t, .05, .9, .01); } } const q = s; setTimeout(() => surPas?.(q), Math.max(0, (t - ac.currentTime) * 1000)); i++; t += pas; } }, 50);
    return () => { clearInterval(id); b.gain.setTargetAtTime(0, ac.currentTime, .05); setTimeout(() => b.disconnect(), 500); };
}
// un son court quand on fait résonner un passage
export function resonner(k) { if (!ac) return; osc(out, "sine", hz(69 + [0, 3, 7, 10, 12][Math.min(4, Math.floor(k * 5))]), ac.currentTime, .05, .5, .02); }
// silhouette d'un morceau : [graves, aigus] entre 0 et 1, calculée avec les mêmes règles que le son
const formes = new Map();
export function forme(post, n = 640) {
    if (formes.has(post.id)) return formes.get(post.id); if (post.forme) return post.forme;
    const G = new Float32Array(n), A = new Float32Array(n), k = post.seed, doux = post.genre === "Ambient" ? .55 : post.genre === "Lo-fi" ? .72 : 1; for (let j = 0; j < n; j++) { const u = j / n, m = Math.floor(u * 32), ph = (u * 32) % 1, sec = [.35, .55, .8, 1, .45, .9, 1, .6][Math.floor(m / 4)], h = (x) => { const v = Math.sin(x * 127.1 + k * 311.7) * 43758.5; return v - Math.floor(v); }, bat = post.genre === "Ambient" ? .6 + .4 * Math.sin(u * 40 + k) : .45 + .55 * (1 - ((ph * 4) % 1)) ** 1.4; G[j] = Math.min(1, sec * bat * (.72 + .28 * h(j)) * doux); A[j] = Math.min(1, (m < 2 ? .35 : 1) * sec * (.3 + .7 * h(j * 1.7 + 9)) * (.6 + .4 * Math.sin(u * 70 + k * 2)) * doux + .08); }
    const f = [G, A]; formes.set(post.id, f); return f;
}
// place d'un morceau dans le ciel : x = calme → vif, y = nuit → jour
export const place = (p) => { const e = { Ambient: .08, "Lo-fi": .24, House: .52, Techno: .72, Trap: .62, "Future bass": .74, "Drum and bass": .93 }[p.genre] ?? .5, c = { Ambient: .42, "Lo-fi": .60, House: .84, Techno: .12, Trap: .28, "Future bass": .86, "Drum and bass": .40 }[p.genre] ?? .5, s = p.seed || 1; return [Math.min(.97, Math.max(.03, e + ((s * 37) % 17 - 8) / 95)), Math.min(.95, Math.max(.05, c + ((s * 53) % 19 - 9) / 75))]; };
export const tempo = (p) => BPM[p.genre] || 120;

function sequence(post, b, depart = 0) {
    const k = post.seed, pas = 60 / BPM[post.genre] / 4, r = 45 + (k * 5) % 12, acc = [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 20]], ordre = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]][k % 3];
    const mel = Array.from({ length: 16 }, (_, j) => ((k * 7 + j * j * 3) % 5 < 3 ? [0, 3, 5, 7, 10, 12][(k * 3 + j * 5) % 6] : null));
    let i = depart, t = ac.currentTime + .06;
    return setInterval(() => {
        while (t < ac.currentTime + .18) {
            const s = i % 16, ba = i >> 4, A = acc[ordre[ba % 4]], plein = ba % 16 >= 2, q = post.genre;
            const kick = () => osc(b, "sine", 150, t, .95, .26, .001, 0, 42), sn = () => { bruit(b, t, .42, .14, 1500); osc(b, "triangle", 190, t, .25, .1); }, hh = (p = .13, d = .04) => bruit(b, t, p, d, 8000);
            if (q === "House") { if (s % 4 === 0) kick(); if (s % 4 === 2) hh(.2, .09); if (plein && s % 8 === 4) sn(); if (s % 4 && (s + k) % 3 === 0) osc(b, "sawtooth", hz(r + A[0] - 12), t, .3, .16, .005, 520); if ([0, 3, 6, 10].includes(s)) A.forEach((n) => osc(b, "square", hz(r + n + 12), t, .05, .16, .004, 1900)); }
            if (q === "Techno") { if (s % 4 === 0) kick(); hh(s % 4 === 2 ? .17 : .06, .03); if (s % 4) osc(b, "sawtooth", hz(r - 12 + (s % 7 === 3 ? 3 : 0)), t, .27, .1, .004, 300 + ba % 8 * 110); if (plein && (s === 3 || s === 11)) osc(b, "square", hz(r + 12 + A[1]), t, .09, .2, .004, 1400); }
            if (q === "Lo-fi") { if ([0, 7, 10].includes(s)) kick(); if (s % 8 === 4) sn(); if (s % 2 === 0) hh(.06, .03); if (s === 0) A.forEach((n, j) => osc(b, "triangle", hz(r + n + 12), t + j * .02, .11, 1.7, .03, 1300)); if (s % 2 === 0 && mel[s] != null) osc(b, "sine", hz(r + 24 + mel[s]), t, .1, .5, .01); }
            if (q === "Future bass") { if (s === 0 || s === 10) kick(); if (s === 8) sn(); if (s % 2 === 0) hh(.08); if ([0, 3, 6, 8, 11, 14].includes(s)) A.forEach((n) => { osc(b, "sawtooth", hz(r + n + 12), t, .055, .24, .01, 2600); osc(b, "sawtooth", hz(r + n + 12.12), t, .05, .24, .01, 2600); }); if (s === 0) osc(b, "sine", hz(r + A[0] - 12), t, .4, .7); if (plein && mel[s] != null) osc(b, "square", hz(r + 24 + mel[s]), t, .045, .14, .004, 3200); }
            if (q === "Trap") { if ([0, 6, 10].includes(s)) osc(b, "sine", hz(r + A[0] - 12) * 1.8, t, .75, .75, .002, 0, hz(r + A[0] - 12)); if (s === 8) sn(); hh(.1, .03); if (s > 11 && ba % 2) bruit(b, t + pas / 2, .09, .03, 8000); if (s % 4 === 0 && mel[s] != null) osc(b, "triangle", hz(r + 24 + mel[s]), t, .13, .45); }
            if (q === "Ambient") { if (s === 0) A.forEach((n, j) => { osc(b, "sine", hz(r + n + 12), t, .12, 5, 1.2); osc(b, "triangle", hz(r + n + 24.05), t + j * .3, .035, 4, 1.5); }); if (s % 4 === 0 && mel[s] != null) osc(b, "sine", hz(r + 36 + mel[s]), t, .07, 2.4, .02); }
            if (q === "Drum and bass") { if ([0, 10].includes(s)) kick(); if ([4, 12].includes(s)) sn(); if (s % 2 === 0) hh(.11); if ([7, 9].includes(s)) bruit(b, t, .1, .05, 2500); if (s % 8 === 0) osc(b, "sawtooth", hz(r + A[0] - 12), t, .32, .5, .01, 420); if (plein && s === 0) A.forEach((n) => osc(b, "triangle", hz(r + n + 24), t, .07, 1.1, .05)); }
            i++; t += pas;
        }
    }, 50);
}
