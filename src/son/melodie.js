// Suivi de hauteur (voix, sifflet), mélodie dominante d'un mélange, et recherche d'un air fredonné.
import { FFT, souffle, borne, mediane } from "./fft.js";

/* ---------- hauteur d'une voix seule : méthode YIN, avec affinage parabolique ---------- */
export function hauteur(x, debut, taille, sr, min = 70, max = 1100) {
    const T1 = Math.min(taille - 2, Math.floor(sr / min)), T0 = Math.max(2, Math.floor(sr / max)), W = taille, d = hauteur.d?.length >= T1 + 2 ? hauteur.d : (hauteur.d = new Float32Array(T1 + 2)); let e = 0;
    for (let i = 0; i < W; i++) { const v = x[debut + i] || 0; e += v * v; } const niveau = Math.sqrt(e / W); if (niveau < .0025) return { f: 0, sur: 0, niveau };
    let som = 0; d[0] = 1; let best = 0;
    for (let t = 1; t <= T1; t++) { let s = 0; for (let i = 0; i < W; i += 2) { const v = (x[debut + i] || 0) - (x[debut + i + t] || 0); s += v * v; } som += s; d[t] = som ? s * t / som : 1; }
    for (let t = T0; t < T1; t++) if (d[t] < .16) { while (t + 1 < T1 && d[t + 1] < d[t]) t++; best = t; break; }
    if (!best) { let m = 1; for (let t = T0; t < T1; t++) if (d[t] < m) { m = d[t]; best = t; } if (m > .38) return { f: 0, sur: 1 - m, niveau }; }
    const a = d[best - 1], b = d[best], c = d[best + 1], q = a - 2 * b + c, t = best + (q ? .5 * (a - c) / q : 0); return { f: sr / t, sur: 1 - b, niveau };
}
// courbe de hauteur en demi-tons MIDI, une valeur toutes les `pas` secondes (NaN quand personne ne chante)
export async function suivre(x, sr, pas = .02) {
    const k = Math.max(1, Math.round(sr / 22050)); let y = x; if (k > 1) { y = new Float32Array(Math.floor(x.length / k)); let l = 0; const a = Math.min(1, 1.6 / k); for (let i = 0; i < y.length; i++) { let s = 0; for (let j = 0; j < k; j++) { l += (x[i * k + j] - l) * a; s += l; } y[i] = s / k; } }
    const s2 = sr / k, W = 640, n = Math.floor((y.length - W * 2) / (pas * s2)), H = new Float32Array(Math.max(0, n)).fill(NaN), S = new Float32Array(Math.max(0, n)), N = new Float32Array(Math.max(0, n)); let crete = 0;
    for (let i = 0; i < n; i++) { const h = hauteur(y, Math.floor(i * pas * s2), W, s2); N[i] = h.niveau; crete = Math.max(crete, h.niveau); S[i] = h.sur; if (h.f) H[i] = 69 + 12 * Math.log2(h.f / 440); if (i % 120 === 119) await souffle(); }
    for (let i = 0; i < n; i++) if (N[i] < crete * .06 || S[i] < .62) H[i] = NaN;
    // sauts d'octave isolés, puis médiane sur cinq images
    const y2 = new Float32Array(H.length).fill(NaN); for (let i = 0; i < H.length; i++) { const v = []; for (let j = -3; j <= 3; j++) if (H[i + j] === H[i + j] && H[i + j] !== undefined) v.push(H[i + j]); if (v.length >= 3 && H[i] === H[i]) { const m = mediane(v); y2[i] = Math.abs(H[i] - m) > 6 ? m : mediane(v.filter((z) => Math.abs(z - m) < 6)); } }
    return { h: y2, n: N, pas };
}
// courbe → notes [début, durée, hauteur en demi-tons]
export function enNotes({ h, pas }, { min = .07, ecart = .62 } = {}) {
    const r = []; let c = null; const fin = () => { if (c && c.v.length * pas >= min) r.push([c.i * pas, c.v.length * pas, mediane(c.v)]); c = null; };
    for (let i = 0; i < h.length; i++) { const v = h[i]; if (v !== v) { if (c && ++c.trou > 2) fin(); continue; } if (c) { const m = mediane(c.v.slice(-9)); if (Math.abs(v - m) > ecart) { c.doute = (c.doute || 0) + 1; if (c.doute > 2) { const g = i - 2; fin(); c = { i: g, v: [...h.slice(g, i + 1)].filter((z) => z === z), trou: 0 }; } continue; } c.doute = 0; c.trou = 0; c.v.push(v); } else c = { i, v: [v], trou: 0 }; }
    fin(); return r.map(([t, d, p]) => [t, d, Math.round(p * 100) / 100]);
}

/* ---------- mélodie dominante d'un mélange : somme d'harmoniques, puis chemin le plus lisse ---------- */
export async function melodieDominante(x, sr) {
    const T = 2048, saut = Math.round(sr * .05), f = new FFT(T), M = new Float32Array(T / 2 + 1), n = Math.max(0, Math.floor(x.length / saut)), P0 = 55, NP = 34, S = []; const hz = (m) => 440 * 2 ** ((m - 69) / 12); let force = 0;
    for (let i = 0; i < n; i++) {
        f.module(x, i * saut - T / 2, M); const s = new Float32Array(NP); let tot = 1e-9; for (let k = 8; k < T / 2; k++) tot += M[k];
        for (let p = 0; p < NP; p++) { let v = 0; for (let h = 1, w = 1; h <= 5; h++, w *= .72) { const b = hz(P0 + p) * h / sr * T, j = Math.round(b); if (j > T / 2 - 2) break; v += w * Math.sqrt(Math.max(M[j - 1] * .7, M[j], M[j + 1] * .7)); } s[p] = v; }
        let m = 0; for (const v of s) m = Math.max(m, v); for (let p = 0; p < NP; p++) s[p] = (s[p] / (m || 1)) * (1 + p * .012); S.push(s); force += m / Math.sqrt(tot); if (i % 200 === 199) await souffle();
    }
    if (!n) return { notes: [], force: 0 };
    let D = Float32Array.from(S[0]); const R = []; for (let i = 1; i < n; i++) { const E = new Float32Array(NP), r = new Uint8Array(NP); for (let p = 0; p < NP; p++) { let b = -1e9, bi = p; for (let q = Math.max(0, p - 12); q < Math.min(NP, p + 13); q++) { const v = D[q] - (q === p ? 0 : .16 + .015 * Math.abs(q - p)); if (v > b) { b = v; bi = q; } } E[p] = b + S[i][p]; r[p] = bi; } D = E; R.push(r); }
    let p = D.indexOf(Math.max(...D)); const c = new Uint8Array(n); c[n - 1] = p; for (let i = n - 2; i >= 0; i--) c[i] = p = R[i][p];
    const notes = []; for (let i = 0; i < n;) { let j = i; while (j < n && c[j] === c[i]) j++; if (j - i >= 2) notes.push([Math.round(i * 50) / 1000, Math.round((j - i) * 50) / 1000, P0 + c[i]]); i = j; }
    return { notes, force: borne(force / n / 2.2) };
}

/* ---------- retrouver un air fredonné ---------- */
// L'air devient une suite de hauteurs (une toutes les 80 ms, silences ôtés). On cherche dans chaque morceau le passage
// qui suit le même dessin, quelle que soit la note de départ, et même si l'on chante plus vite ou plus lentement.
const TRAME = .08;
export function trame(notes, vitesse = 1) { const r = [], t = []; for (let i = 0; i < notes.length; i++) { const [a, d, p] = notes[i], suite = notes[i + 1]?.[0] ?? a + d, l = Math.min(d + .6, suite - a) / vitesse, n = Math.max(1, Math.round(l / TRAME)); for (let k = 0; k < n; k++) { r.push(p); t.push(a + k * TRAME * vitesse); } } return { p: Float32Array.from(r), t }; }
export function trameVoix({ h, pas }) { const r = [], k = TRAME / pas; let der = NaN, trou = 0; for (let i = 0; i < h.length; i += k) { const v = []; for (let j = Math.floor(i); j < Math.min(h.length, Math.ceil(i + k)); j++) if (h[j] === h[j]) v.push(h[j]); if (v.length) { der = mediane(v); r.push(der); trou = 0; } else if (der === der && ++trou < 6) r.push(der); } while (trou-- > 0 && r.length) r.pop(); return Float32Array.from(r); }
function aligner(q, r, tr, borneSup) {
    const n = q.length, m = r.length, inf = 1e9; let a = new Float32Array(m + 1).fill(inf), b = new Float32Array(m + 1).fill(inf), c, oa = new Int32Array(m + 1), ob = new Int32Array(m + 1), oc = new Int32Array(m + 1); c = new Float32Array(m + 1); const K = 3.2;
    const d = (i, j) => { const e = Math.abs(q[i] - tr - r[j]); return e < .35 ? 0 : e > K ? K : e; };
    for (let j = 1; j <= m; j++) { b[j] = d(0, j - 1); ob[j] = j - 1; }
    for (let i = 1; i < n; i++) { let mi = inf; c[0] = inf; for (let j = 1; j <= m; j++) { const e = d(i, j - 1); let v = b[j - 1], o = ob[j - 1]; if (j > 1 && b[j - 2] + .5 * e < v) { v = b[j - 2] + .5 * e; o = ob[j - 2]; } const w = a[j - 1] + d(i - 1, j - 1); if (i > 1 && w < v) { v = w; o = oa[j - 1]; } c[j] = v + e; oc[j] = o; if (c[j] < mi) mi = c[j]; } if (mi / n > borneSup) return [inf, 0, 0]; const t = a, to = oa; a = b; oa = ob; b = c; ob = oc; c = t; oc = to; }
    let s = inf, f = 0; for (let j = 1; j <= m; j++) if (b[j] < s) { s = b[j]; f = j; } return [s / n, ob[f], f];
}
// bibliotheque : [{ id, notes }] ; renvoie les morceaux du plus proche au plus lointain, avec la seconde où l'air commence
export async function retrouver(voix, bibliotheque) {
    const q = voix instanceof Float32Array ? voix : trameVoix(voix); if (q.length < 12) return []; const mq = mediane(q), res = [];
    for (const b of bibliotheque) {
        if (!b.notes?.length) continue; const R = trame(b.notes), mr = mediane(R.p); let m = [1e9, 0, 0, 0]; const base = mq - mr;
        for (let s = -8; s <= 8; s += 1) { const r = aligner(q, R.p, base + s, m[0]); if (r[0] < m[0]) m = [...r, base + s]; }
        for (const s of [-.6, -.3, .3, .6]) { const r = aligner(q, R.p, m[3] + s, m[0]); if (r[0] < m[0]) m = [...r, m[3] + s]; }
        res.push({ id: b.id, ecart: m[0], seconde: R.t[m[1]] ?? 0, fin: R.t[Math.min(R.t.length - 1, m[2])] ?? 0 }); await souffle();
    }
    res.sort((a, b) => a.ecart - b.ecart); const e2 = res[1]?.ecart ?? 3; res.forEach((r, i) => { r.proche = borne(1 - r.ecart / 1.9); r.net = i ? 0 : borne((e2 - r.ecart) / .5); }); return res;
}
// une mélodie qui bouge assez pour être reconnue ?
export const parlante = (q) => { const s = new Set(); for (const v of q) if (v === v) s.add(Math.round(v)); return s.size >= 3 && q.length >= 25; };
