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
    const k = post.seed, pas = 60 / BPM[post.genre] / 4, r = 45 + (k * 5) % 12, acc = [[0, 3, 7, 10], [8, 12, 15, 19], [3, 7, 10, 14], [10, 14, 17, 20]], ordre = [[0, 1, 2, 3], [0, 2, 1, 3], [0, 3, 1, 2]][k % 3];
    const mel = Array.from({ length: 16 }, (_, j) => ((k * 7 + j * j * 3) % 5 < 3 ? [0, 3, 5, 7, 10, 12][(k * 3 + j * 5) % 6] : null));
    let i = 0, t = ac.currentTime + .06;
    timer = setInterval(() => {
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
