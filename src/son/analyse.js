// Écoute d'un morceau par SICA : tempo, place des temps, tonalité, énergie, silhouette, ce qui est présent ou absent.
// Fonctions pures : elles prennent des échantillons et ne touchent ni à la page ni au contexte audio. Testées sous Node.
import { FFT, souffle, borne, reduire } from "./fft.js";
import { melodieDominante } from "./melodie.js";

export const NOMS = ["Do", "Do dièse", "Ré", "Mi bémol", "Mi", "Fa", "Fa dièse", "Sol", "La bémol", "La", "Si bémol", "Si"];
export const nomCle = (c) => (c ? `${NOMS[c.tonique]} ${c.mineur ? "mineur" : "majeur"}` : "");
export const MAJEURE = [0, 2, 4, 5, 7, 9, 11], MINEURE = [0, 2, 3, 5, 7, 8, 10];
export const gamme = (c) => (c?.mineur ? MINEURE : MAJEURE);
// Position sur la roue des quintes : deux morceaux voisins sur la roue se mélangent sans grincer.
export const roue = (c) => (((c.mineur ? c.tonique + 3 : c.tonique) * 7) % 12 + 12) % 12;
export const ecartCles = (a, b) => { if (!a || !b) return 3; const d = Math.abs(roue(a) - roue(b)), r = Math.min(d, 12 - d); return r + (a.mineur !== b.mineur && r ? .5 : 0); };

/* ---------- tempo ---------- */
// Enveloppe d'attaques : combien le spectre monte d'une image à l'autre, en tout et dans les graves.
export async function attaques(x, sr, pasImage = 256, taille = 1024) {
    const f = new FFT(taille), n = Math.max(0, Math.floor((x.length - taille / 2) / pasImage)), B = 30, tot = new Float32Array(n), bas = new Float32Array(n), aigu = new Float32Array(n), M = new Float32Array(taille / 2 + 1), av = new Float32Array(B), bord = [];
    for (let b = 0; b <= B; b++) bord.push(Math.max(b, Math.round(40 * (sr * .45 / 40) ** (b / B) / sr * taille)));
    for (let i = 1; i <= B; i++) if (bord[i] <= bord[i - 1]) bord[i] = bord[i - 1] + 1;
    const hz = (b) => bord[b] * sr / taille;
    for (let i = 0; i < n; i++) {
        f.module(x, i * pasImage - taille / 2, M); let t = 0, g = 0, h = 0;
        for (let b = 0; b < B; b++) { let e = 0; for (let k = bord[b]; k < Math.min(bord[b + 1], M.length); k++) e += M[k] * M[k]; const l = Math.log(1 + 3000 * Math.sqrt(e)), d = l - av[b]; av[b] = l; if (d > 0 && i) { t += d; if (hz(b) < 150) g += d; if (hz(b) > 1500) h += d; } }
        tot[i] = t; bas[i] = g; aigu[i] = h; if (i % 600 === 599) await souffle();
    }
    const moyenne = (t) => { let q = 0; for (const v of t) q += v; return q / (n || 1); }, brut = [moyenne(tot), moyenne(bas), moyenne(aigu)];
    return { tot: detendre(tot), bas: detendre(bas), aigu: detendre(aigu), brut, ips: sr / pasImage };
}
// enlève la moyenne locale, garde ce qui dépasse
function detendre(e) {
    const n = e.length, y = new Float32Array(n), w = 24; let s = 0, c = 0, m = 0;
    for (let i = 0; i < Math.min(w, n); i++) { s += e[i]; c++; }
    for (let i = 0; i < n; i++) { y[i] = Math.max(0, e[i] - s / c); m += y[i] * y[i]; if (i + w < n) { s += e[i + w]; c++; } if (i - w >= 0) { s -= e[i - w]; c--; } }
    m = Math.sqrt(m / (n || 1)) || 1; for (let i = 0; i < n; i++) y[i] = Math.min(6, y[i] / m); return y;
}
const lire = (t, p) => { const i = Math.floor(p), f = p - i; return i < 0 || i + 1 >= t.length ? 0 : t[i] * (1 - f) + t[i + 1] * f; };
// plage : ce que l'on sait déjà du style (« hardstyle » → 140 à 180). Elle départage un tempo et sa moitié, elle ne force rien.
export function tempoDepuis(A, plage) {
    const { tot, bas, ips } = A, n = tot.length; if (n < ips * 3) return { bpm: 120, sur: 0, debut: 0 };
    // 1. autocorrélation : à quel intervalle le morceau se ressemble-t-il ?
    const LM = Math.min(n - 1, Math.floor(ips * 4.2)), ac = new Float32Array(LM + 1), melange = new Float32Array(n); for (let i = 0; i < n; i++) melange[i] = tot[i] + .8 * bas[i];
    let moy = 0; for (let i = 0; i < n; i++) moy += melange[i]; moy /= n; for (let i = 0; i < n; i++) melange[i] -= moy;
    for (let l = 0; l <= LM; l++) { let s = 0; for (let i = l; i < n; i++) s += melange[i] * melange[i - l]; ac[l] = s / (n - l); }
    const z = ac[0] || 1; for (let l = 0; l <= LM; l++) ac[l] /= z;
    // 2. chaque tempo candidat est noté sur ses multiples, avec une préférence douce pour 90 à 150
    const note = (b) => { const l = ips * 60 / b; let s = 0, p = 0; for (const [k, w] of [[1, 1], [2, 1], [3, .5], [4, 1.1], [.5, .35], [1.5, -.25]]) { if (l * k > LM) continue; s += w * lire(ac, l * k); p += Math.abs(w); } return s / p * (plage && b >= plage[0] && b <= plage[1] ? 1.4 : Math.exp(-.5 * (Math.log2(b / 122) / .62) ** 2)); };
    const cand = []; for (let b = 60; b <= 190; b += .25) cand.push([b, note(b)]);
    const pics = cand.filter(([, v], i) => v > (cand[i - 1]?.[1] ?? -9) && v >= (cand[i + 1]?.[1] ?? -9)).sort((x, y) => y[1] - x[1]).slice(0, 7);
    // un bon tempo explique toutes les attaques : elles tombent sur sa grille de doubles-croches, et surtout sur ses temps
    const grille = (b) => { let m = 0; const T = ips * 60 / b; for (const d of [-.006, -.003, 0, .003, .006]) { const t = T * (1 + d), k = Math.min(48, Math.floor(n / t)); for (const o of [0, .33, .62]) { const i0 = Math.floor(o * Math.max(0, n - k * t)); const h = new Float32Array(32); for (let i = i0; i < Math.min(n, i0 + k * t); i++) { const u = ((i - i0) / t) % 1; h[Math.floor(u * 32)] += tot[i] + bas[i]; } let S = 0; for (const v of h) S += v; if (!S) continue; for (let p = 0; p < 8; p++) { const c = (i) => h[(p + i) % 32] + .6 * (h[(p + i + 1) % 32] + h[(p + i + 31) % 32]); let best = 0; for (let q = 0; q < 4; q++) { const v = 1.25 * c(q * 8) + 1.05 * c((q * 8 + 16) % 32) + .6 * (c((q * 8 + 8) % 32) + c((q * 8 + 24) % 32)); best = Math.max(best, v); } m = Math.max(m, best / S); } } } return m; };
    let mb = 120, ms = -1; for (const [b, v] of pics) { const q = v * (.15 + grille(b)) ** 1.6; if (q > ms) { ms = q; mb = b; } }
    // 3. réglage fin : le tempo juste est celui dont la pulsation reste en phase jusqu'à la fin du morceau
    const phase = (b, h) => { const w = 2 * Math.PI * b / 60 * h / ips; let r = 0, m = 0; const c = Math.cos(w), s = Math.sin(w); let x = 1, y = 0; for (let i = 0; i < n; i++) { r += melange[i] * x; m -= melange[i] * y; const u = x * c - y * s; y = x * s + y * c; x = u; if ((i & 1023) === 0) { const k = 1 / Math.hypot(x, y); x *= k; y *= k; } } return [r, m]; };
    const force = (b) => [1, 2, 4].reduce((s, h) => { const [r, m] = phase(b, h); return s + Math.hypot(r, m) * (h === 1 ? 1 : .8); }, 0);
    const pas1 = Math.min(.25, 60 * ips / n / 6); let fb = mb, fs = -1; for (let b = mb * .975; b <= mb * 1.025; b += pas1) { const s = force(b); if (s > fs) { fs = s; fb = b; } }
    for (let p = pas1 / 2; p > .002; p /= 2) for (const b of [fb - p, fb + p]) { const s = force(b); if (s > fs) { fs = s; fb = b; } }
    // les morceaux faits à l'ordinateur ont presque toujours un tempo rond
    for (const r of [1, .5]) { const e = Math.round(fb / r) * r; if (Math.abs(e - fb) < (r === 1 ? .3 : .09) && force(e) > fs * (Math.abs(e - fb) < .09 ? .9 : .97)) { fb = e; break; } }
    // 4. où tombent les temps : la phase qui ramasse le plus d'attaques, les graves comptant double
    const T = ips * 60 / fb; let dp = 0, ds = -1; const N = Math.floor((n - T) / T); for (let p = 0; p < T; p += .5) { let s = 0; for (let k = 0; k < N; k++) { const q = p + k * T; s += Math.max(lire(tot, q), lire(tot, q + 1)) + 1.6 * Math.max(lire(bas, q), lire(bas, q + 1)); } if (s > ds) { ds = s; dp = p; } }
    // une pulsation lente couverte d'attaques serrées est en fait deux fois plus rapide (drum and bass, trap)
    let forts = 0; const seuil = 1.1; for (let i = 1; i < n - 1; i++) if (tot[i] > seuil && tot[i] >= tot[i - 1] && tot[i] > tot[i + 1]) forts++; const parTemps = forts / (n / T); let ref = 0; for (let i = 0; i < n; i++) ref += tot[i] + 1.6 * bas[i]; const sur = borne((ds / Math.max(1, N) / (ref / n) - 1.6) / 3);
    if (fb < 95 && parTemps > 3.1) fb *= 2;
    return { bpm: fb, sur, parTemps, debut: (dp / ips + .012) % (60 / fb), octaves: [fb / 2, fb * 2].filter((b) => b > 55 && b < 200) };
}

/* ---------- tonalité ---------- */
const PROFILS = { // profils de tonalité pour la musique électronique (Faraldo, 2016) et la musique tonale (Krumhansl, 1990)
    maj: [[1, 0, .42, 0, .53, .37, 0, .77, 0, .38, .21, .30], [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]],
    min: [[1, 0, .36, .39, 0, .38, 0, .74, .27, 0, .42, .23], [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]],
};
const corr = (a, b, d) => { let ma = 0, mb = 0; for (let i = 0; i < 12; i++) { ma += a[i]; mb += b[i]; } ma /= 12; mb /= 12; let s = 0, x = 0, y = 0; for (let i = 0; i < 12; i++) { const u = a[(i + d) % 12] - ma, v = b[i] - mb; s += u * v; x += u * u; y += v * v; } return s / (Math.sqrt(x * y) || 1); };
// chroma : l'énergie de chacune des douze notes, image par image
export async function chromas(x, sr, taille = 4096, saut = 2048) {
    const f = new FFT(taille), M = new Float32Array(taille / 2 + 1), n = Math.max(1, Math.floor(x.length / saut)), C = [], basses = [], k0 = Math.ceil(38 / sr * taille), k1 = Math.min(taille / 2 - 2, Math.floor(1900 / sr * taille)), pics = [];
    for (let i = 0; i < n; i++) {
        f.module(x, i * saut - taille / 2, M); const p = [];
        for (let k = k0; k < k1; k++) if (M[k] > M[k - 1] && M[k] >= M[k + 1] && M[k] > 1e-5) { const a = M[k - 1], b = M[k], c = M[k + 1], d = .5 * (a - c) / (a - 2 * b + c || 1), h = (k + d) * sr / taille; p.push(69 + 12 * Math.log2(h / 440), b ** .8); }
        pics.push(p); if (i % 160 === 159) await souffle();
    }
    // accordage : les morceaux ne sont pas tous exactement à 440 Hz
    let r = 0, m = 0; for (const p of pics) for (let j = 0; j < p.length; j += 2) { const a = 2 * Math.PI * p[j]; r += Math.cos(a) * p[j + 1]; m += Math.sin(a) * p[j + 1]; } const accord = Math.atan2(m, r) / (2 * Math.PI);
    // le grave a sa propre lecture ; au-dessus, chaque harmonique est pesé moins fort que sa fondamentale
    const poly = []; for (const p of pics) { const c = new Float32Array(12), b = new Float32Array(12), v = new Float32Array(12); for (let j = 0; j < p.length; j += 2) { const t = p[j] - accord, e = Math.round(t), d = Math.abs(t - e), k = ((e % 12) + 12) % 12; if (t < 50) { b[k] += p[j + 1] * (d < .5 ? 1 : 0); continue; } if (d > .36) continue; const w = p[j + 1] * (1 - d * 1.8); c[k] += w * (t > 80 ? .45 : 1); if (t > 80) c[(k + 5) % 12] += w * .22; if (t < 82) v[k] = Math.max(v[k], w); } C.push(c); basses.push(b); let m = 0; for (const z of v) m = Math.max(m, z); poly.push(m ? v.filter((z) => z > m * .5).length : 0); }
    return { C, basses, poly, accord, saut: saut / sr };
}
const GAMME_MAJ = [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1];
export function cleDepuis({ C, basses }) {
    const g = new Float32Array(12), b = new Float32Array(12); C.forEach((c, i) => { let m = 0; for (let k = 0; k < 12; k++) m = Math.max(m, c[k]); if (m > 0) for (let k = 0; k < 12; k++) g[k] += c[k] / (m + .05) * Math.min(1, m * 8); const q = basses?.[i]; if (q) { let z = 0, j = -1; for (let k = 0; k < 12; k++) if (q[k] > z) { z = q[k]; j = k; } if (j >= 0) b[j] += 1; } });
    let sb = 0; for (const v of b) sb += v; sb = sb || 1; const r = [];
    // d'abord les sept notes utilisées, puis laquelle fait office de maison : majeur ou relatif mineur
    for (let t = 0; t < 12; t++) { const f = corr(g, GAMME_MAJ, t); for (const mineur of [false, true]) { const o = mineur ? (t + 9) % 12 : t, [p, q] = PROFILS[mineur ? "min" : "maj"]; r.push({ tonique: o, mineur, note: .45 * f + .34 * corr(g, p, o) + .21 * corr(g, q, o) + .16 * (b[o] + .35 * b[(o + 7) % 12]) / sb }); } }
    r.sort((x, y) => y.note - x.note); const autre = r.find((x) => ecartCles(x, r[0]) > 0); return { tonique: r[0].tonique, mineur: r[0].mineur, sur: borne((r[0].note - autre.note) * 5 + (r[0].note - .5) * .6), autre: { tonique: r[1].tonique, mineur: r[1].mineur }, chroma: [...g] };
}

/* ---------- premier temps de la mesure ---------- */
// L'accord change et la grosse caisse tombe sur le « un » ; la caisse claire, sur le deux et le quatre.
export function mesureDepuis(A, H, t) {
    const T = 60 / t.bpm, d = A.tot.length / A.ips, s = [0, 0, 0, 0], n = Math.floor((d - t.debut) / T); let pc = null, m = 0;
    const lireC = (a, b) => { const c = new Float32Array(12), i0 = Math.max(0, Math.round(a / H.saut)), i1 = Math.min(H.C.length, Math.round(b / H.saut)); for (let i = i0; i < Math.max(i1, i0 + 1) && i < H.C.length; i++) for (let k = 0; k < 12; k++) c[k] += H.C[i][k]; let q = 0; for (let k = 0; k < 12; k++) q += c[k] * c[k]; q = Math.sqrt(q) || 1; for (let k = 0; k < 12; k++) c[k] /= q; return c; };
    const ch = []; for (let k = 0; k < n; k++) { const c = lireC(t.debut + k * T, t.debut + (k + 1) * T); let e = 0; if (pc) for (let j = 0; j < 12; j++) e += c[j] * pc[j]; ch.push(pc ? 1 - e : 0); pc = c; m += ch[k]; } m = m / (n || 1) || 1;
    for (let k = 0; k < n; k++) { const q = (t.debut + k * T) * A.ips, b = Math.max(lire(A.bas, q), lire(A.bas, q + 1)), a = Math.max(lire(A.aigu, q), lire(A.aigu, q + 1)); s[k % 4] += 1.5 * Math.min(4, ch[k] / m) + .35 * b; s[(k + 1) % 4] += .10 * a; s[(k + 3) % 4] += .10 * a; }
    const i = s.indexOf(Math.max(...s)); return { un: (t.debut + i * T) % (4 * T), nets: s.map((v) => v / (n || 1)) };
}

/* ---------- accords, une lecture par mesure ---------- */
// Renvoie [fondamentale, mineur ? 1 : 0] pour chaque mesure : de quoi montrer les notes qui tombent bien.
export function accordsDepuis(H, bpm, un, duree, cle) {
    const B = 240 / bpm, G = gamme(cle), dans = (n) => G.includes((((n - cle.tonique) % 12) + 12) % 12), r = []; let av = -1;
    for (let t = un; t < duree - B * .4; t += B) {
        const c = new Float32Array(12), b = new Float32Array(12), i0 = Math.floor(t / H.saut), i1 = Math.min(H.C.length, Math.ceil((t + B) / H.saut)); for (let i = Math.max(0, i0); i < i1; i++) for (let k = 0; k < 12; k++) { c[k] += H.C[i][k]; b[k] += H.basses[i][k]; }
        let sc = 0, sb = 0; for (let k = 0; k < 12; k++) { sc += c[k]; sb += b[k]; } sc = sc || 1; sb = sb || 1; let m = -9, mi = 0;
        for (let q = 0; q < 24; q++) { const f = q % 12, t3 = q > 11 ? 3 : 4; if (!dans(f) || !dans(f + t3) || !dans(f + 7)) continue; const v = (c[f] * 1.1 + c[(f + t3) % 12] + c[(f + 7) % 12] * .9) / sc + .5 * b[f] / sb + (q === av ? .02 : 0); if (v > m) { m = v; mi = q; } }
        r.push([mi % 12, mi > 11 ? 1 : 0]); av = mi;
    }
    return r;
}

/* ---------- silhouette, énergie, présences ---------- */
export function silhouette(canaux, sr, n = 640) {
    const G = new Float32Array(n), A = new Float32Array(n), L = canaux[0].length, q = L / n, a = 1 - Math.exp(-2 * Math.PI * 220 / sr); let lp = 0, m1 = 1e-6, m2 = 1e-6, tot = 0; const D = canaux[1] || canaux[0];
    for (let i = 0; i < n; i++) { let s = 0, h = 0, c = 0; for (let j = Math.floor(i * q); j < Math.floor((i + 1) * q); j++) { const v = (canaux[0][j] + D[j]) / 2; lp += (v - lp) * a; s += lp * lp; h += (v - lp) ** 2; c++; } G[i] = Math.sqrt(s / (c || 1)); A[i] = Math.sqrt(h / (c || 1)); tot += (s + h) / (c || 1); m1 = Math.max(m1, G[i]); m2 = Math.max(m2, A[i]); }
    for (let i = 0; i < n; i++) { G[i] = (G[i] / m1) ** .8; A[i] = (A[i] / m2) ** .8; } return { forme: [G, A], niveau: Math.sqrt(tot / n) };
}
// Mesures utilisées pour savoir ce qu'un brouillon contient. x est ramené à un niveau commun.
export async function mesures(x, sr, A, H, force) {
    const f = new FFT(2048), M = new Float32Array(1025), n = Math.max(1, Math.floor(x.length / 2048)), hz = sr / 2048, E = []; let e = 1e-9, sub = 0, mid = 0, haut = 0, cent = 0, plat = 0, c = 0;
    for (let i = 0; i < n; i++) {
        f.module(x, i * 2048, M); let t = 0, b = 0, h = 0, w = 0, lg = 0, li = 0, z = 1e-9, md = 0; for (let k = 2; k < 1025; k++) { const p = M[k] * M[k], q = k * hz; t += p; if (q > 35 && q < 145) b += p; if (q > 200 && q < 1200) md += p; if (q > 5000) h += p; w += M[k] * q; z += M[k]; if (q > 4000 && q < 10000) { lg += Math.log(p + 1e-14); li += p; } }
        if (t < 1e-9) continue; e += t; sub += b; mid += md; haut += h; cent += w / z; plat += Math.exp(lg / (6000 / hz)) / (li / (6000 / hz) + 1e-13); c++; if (i % 200 === 199) await souffle();
    }
    c = c || 1; const lb = Math.round(sr * .05), al = 1 - Math.exp(-2 * Math.PI * 140 / sr), env = []; let p1 = 0, p2 = 0, s = 0, cc = 0; for (let i = 0; i < x.length; i++) { p1 += (x[i] - p1) * al; p2 += (p1 - p2) * al; s += p2 * p2; if (++cc === lb) { env.push(Math.sqrt(s / cc)); s = cc = 0; } } env.sort((a, b) => a - b); const dec = (q) => env[Math.floor((env.length - 1) * q)] || 0;
    const po = H.poly.filter((v) => v > 0), moy = (t) => t.reduce((a, b) => a + b, 0) / (t.length || 1), l = (v) => Math.log10(v + 1e-6);
    return [A.brut[0] / 10, A.brut[1] / 3, A.brut[2] / 5, l(sub / e), l(mid / e), l(haut / e), cent / c / 3000, plat / c, dec(.5) * 10, dec(.2) * 10, dec(.9) * 10, moy(po) / 4, po.filter((v) => v >= 3).length / (po.length || 1), force * 5, H.poly.filter((v) => !v).length / (H.poly.length || 1)];
}
// Quatre petites régressions logistiques, apprises sur les pistes séparées des morceaux de démonstration (essais/apprendre_presences.py)
const ROLES = ["batterie", "basse", "accords", "melodie"];
export function presencesDepuis(v) { const r = {}; ROLES.forEach((nom, i) => { const P = POIDS[i]; if (!P) return; let z = P.b; v.forEach((x, k) => { z += P.w[k] * (x - P.m[k]) / P.s[k]; }); r[nom] = 1 / (1 + Math.exp(-z)); }); r.clarte = borne((v[6] * 3000 - 500) / 4500); return r; }
const POIDS = JSON.parse(`[{"m":[0.3365,0.2203,0.2061,-1.1144,-0.7232,-2.7938,0.6373,0.1908,0.4768,0.2787,0.9334,0.916,0.7096,0.7582,0.0039],"s":[0.1308,0.1159,0.1061,1.8193,0.5186,1.4151,0.3909,0.156,0.2757,0.2262,0.4797,0.3073,0.3142,0.2842,0.0364],"w":[0.155,0.109,0.59,0.431,-0.179,1.142,0.798,1.459,-0.203,0.023,0.563,-0.002,-0.069,0.112,-0.1],"b":0.419},{"m":[0.3365,0.2203,0.2061,-1.1144,-0.7232,-2.7938,0.6373,0.1908,0.4768,0.2787,0.9334,0.916,0.7096,0.7582,0.0039],"s":[0.1308,0.1159,0.1061,1.8193,0.5186,1.4151,0.3909,0.156,0.2757,0.2262,0.4797,0.3073,0.3142,0.2842,0.0364],"w":[-0.553,-0.32,0.15,0.993,0.049,-0.113,-0.999,-0.082,1.378,1.309,0.214,0.205,-0.112,0.122,-0.023],"b":0.431},{"m":[0.3365,0.2203,0.2061,-1.1144,-0.7232,-2.7938,0.6373,0.1908,0.4768,0.2787,0.9334,0.916,0.7096,0.7582,0.0039],"s":[0.1308,0.1159,0.1061,1.8193,0.5186,1.4151,0.3909,0.156,0.2757,0.2262,0.4797,0.3073,0.3142,0.2842,0.0364],"w":[0.156,-0.049,-0.092,0.299,0.699,0.365,-0.424,-0.09,-0.121,0.314,-0.331,0.473,1.826,0.67,-0.322],"b":-0.074},{"m":[0.3365,0.2203,0.2061,-1.1144,-0.7232,-2.7938,0.6373,0.1908,0.4768,0.2787,0.9334,0.916,0.7096,0.7582,0.0039],"s":[0.1308,0.1159,0.1061,1.8193,0.5186,1.4151,0.3909,0.156,0.2757,0.2262,0.4797,0.3073,0.3142,0.2842,0.0364],"w":[0.356,0.342,0.601,-0.171,0.697,1.067,0.191,-1.387,0.477,0.358,0.063,-0.131,-0.445,1.009,0.174],"b":0.036}]`);

/* ---------- le passage le plus fort ---------- */
export function passageFort(forme, duree, bpm, un = 0, mesures = 8) {
    const [G, A] = forme, n = G.length, T = 240 / bpm, w = Math.max(4, Math.round(Math.min(duree * .5, T * mesures) / duree * n)); let m = -1, mi = 0, s = 0; const e = (i) => G[i] + A[i]; for (let i = 0; i < w; i++) s += e(i);
    for (let i = 0; i + w < n; i++) { let av = 0; for (let j = Math.max(0, i - 12); j < i; j++) av += e(j); av /= Math.min(12, i) || 1; const v = s / w + .35 * Math.max(0, e(i) - av); if (v > m) { m = v; mi = i; } s += e(i + w) - e(i); }
    const t = mi / n * duree, k = Math.max(0, Math.round((t - un) / T)); return Math.min(Math.max(0, duree - T), un + k * T);
}

const egaliser = (x) => { let s = 0; for (const v of x) s += v * v; const g = .12 / (Math.sqrt(s / (x.length || 1)) + 1e-6), y = new Float32Array(x.length); for (let i = 0; i < y.length; i++) y[i] = x[i] * g; return y; };
// Tout à la fois, pour un son décodé : canaux = [Float32Array, Float32Array?]
export async function analyser(canaux, sr, dire = () => { }, plage = null) {
    const duree = canaux[0].length / sr, k = Math.max(1, Math.round(sr / 22050)), x = egaliser(reduire(canaux, k)), s2 = sr / k; dire(.1); await souffle();
    const A = await attaques(x, s2); dire(.4); const t = tempoDepuis(A, plage); const y = reduire([x], 2); dire(.5); await souffle();
    const H = await chromas(y, s2 / 2), cle = cleDepuis(H); dire(.65); const m = mesureDepuis(A, H, t), { forme, niveau } = silhouette(canaux, sr), mel = await melodieDominante(y, s2 / 2); dire(.9); const v = await mesures(x, s2, A, H, mel.force), pr = presencesDepuis(v); dire(1);
    return { duree, bpm: Math.round(t.bpm * 100) / 100, surTempo: t.sur, un: m.un, cle: { tonique: cle.tonique, mineur: cle.mineur }, surCle: cle.sur, autreCle: cle.autre, accords: accordsDepuis(H, t.bpm, m.un, duree, cle), forme, niveau, presences: pr, mesures: v, energie: borne(.5 * (t.sur * .5 + .5) * (Math.min(t.bpm, 180) / 150) + .5 * pr.clarte + 2 * v[2] * .1 - .1), melodie: mel.notes, fort: passageFort(forme, duree, t.bpm, m.un) };
}
