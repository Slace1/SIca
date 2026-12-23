// Le synthétiseur de SICA. Tout est calculé en JavaScript, note par note : le même code sert aux morceaux de
// démonstration, aux greffes et à l'écran instrument, dans tous les navigateurs et aussi sous Node pour les essais.
export const hz = (m) => 440 * 2 ** ((m - 69) / 12);
const TAU = Math.PI * 2, TT = 2048;

/* ---------- tables d'ondes sans repliement : une table par octave ---------- */
const RECETTES = {
    scie: (n) => 1 / n, carre: (n) => (n % 2 ? 1 / n : 0), triangle: (n) => (n % 2 ? (n % 4 === 1 ? 1 : -1) / (n * n) : 0), sinus: (n) => (n === 1 ? 1 : 0),
    piano: (n) => [0, 1, .62, .34, .3, .16, .12, .1, .05, .04, .03, .02][n] || 0, orgue: (n) => [0, 1, .5, .3, 0, .2, 0, 0, .12][n] || 0,
};
const tables = {};
function table(nom, f, sr) {
    const o = Math.max(0, Math.min(9, Math.ceil(Math.log2(f / 27.5)))), k = nom + o + (sr < 30000 ? "b" : ""); if (tables[k]) return tables[k];
    const N = Math.max(1, Math.min(512, Math.floor(sr * .46 / (27.5 * 2 ** o)))), t = new Float32Array(TT + 1); for (let n = 1; n <= N; n++) { const a = RECETTES[nom](n); if (!a) continue; const w = TAU * n / TT; for (let i = 0; i < TT; i++) t[i] += a * Math.sin(w * i); }
    let m = 0; for (const v of t) m = Math.max(m, Math.abs(v)); for (let i = 0; i < TT; i++) t[i] /= m; t[TT] = t[0]; return (tables[k] = t);
}

/* ---------- instruments : [onde, rapport de fréquence, désaccord en centièmes, volume, place gauche-droite] ---------- */
const DET = [-17, -9, 0, 8, 16];
export const INSTRUMENTS = {
    velours: { nom: "Velours", o: [["triangle", 1, 5, .16, .3]], fm: { r: 1, i0: 1.1, i1: .22, t: .28, g: .9 }, plus: [["sinus", 14, 0, .03, -.4]], lp: (f, v) => [900 + 2600 * v, 900 + 2600 * v, 1, .5], env: [.006, .46, .9, .25, .4] },
    verre: { nom: "Verre", o: [["sinus", 2.01, 0, .16, .5]], fm: { r: 3.5, i0: 2, i1: .06, t: .12, g: .95 }, env: [.003, .42, .5, .04, .9] },
    piano: { nom: "Piano", o: [["piano", 1, -2, .7, -.35], ["piano", 1, 3, .55, .35]], lp: (f, v) => [900 + 5200 * v, 500 + f * 1.5, .5, .4], env: [.003, .5, 1.5, .05, .3] },
    soie: { nom: "Soie", o: DET.map((d, i) => ["scie", 1, d, .25, [-.8, .5, 0, -.5, .8][i]]), lp: (f, v) => [900 + f * 2, 2400 + 3 * f * v, .07, .7], vib: [7, 4.6, .4], env: [.018, .46, .5, .72, .28] },
    fil: { nom: "Fil", o: [["scie", 1, -5, .42, -.25], ["carre", 1, 5, .28, .25], ["sinus", .5, 0, .16, 0]], lp: (f, v) => [1800 + 3600 * v, 1300 + 2600 * v, .3, 1.1], vib: [15, 5.4, .22], env: [.01, .46, .3, .74, .14] },
    choeur: { nom: "Chœur", o: [["scie", 1, -10, .5, -.5], ["scie", 1, 9, .5, .5]], formants: [[720, 5, 1], [1180, 7, .75], [2650, 9, .4], [320, 2, .55]], vib: [24, 5.6, .12], env: [.045, 1.0, .4, .8, .26] },
    corde: { nom: "Corde", o: [["scie", 1, -6, .55, -.4], ["scie", 1, 6, .55, .4]], lp: (f, v) => [5400 * v + 700, 400 + f, .07, 1.8], env: [.003, .6, .16, .1, .15] },
    basse: { nom: "Basse", o: [["scie", 1, 0, .5, 0], ["carre", 1, 7, .24, 0], ["sinus", 1, 0, .6, 0]], lp: (f, v) => [260 + 1700 * v, 170 + f * 1.8, .09, 2.2], env: [.004, .56, .3, .6, .08] },
    sub: { nom: "Sub", o: [["sinus", 1, 0, .95, 0], ["triangle", 2, 0, .13, 0], ["scie", 1, 0, .05, 0]], glisse: [.9, .02], env: [.004, .74, .7, .55, .12] },
    nappe: { nom: "Nappe", o: [["scie", 1, -12, .34, -.8], ["scie", 1, 0, .3, 0], ["scie", 1, 12, .34, .8], ["sinus", 1, 0, .3, 0]], lp: (f, v) => [500 + 700 * v, 900 + 1800 * v, 1.2, .5], vib: [6, .7, .2], env: [.7, .42, 1.4, .85, 1.2] },
    orgue: { nom: "Orgue", o: [["orgue", 1, -4, .6, -.4], ["orgue", 1, 4, .55, .4]], lp: () => [3400, 3000, .2, .5], env: [.004, .5, .2, .78, .07] },
};
export const JOUABLES = ["velours", "verre", "fil", "soie", "choeur", "piano", "corde", "basse"];
const sin = new Float32Array(TT + 1); for (let i = 0; i <= TT; i++) sin[i] = Math.sin(TAU * i / TT);

// Une note entière, en stéréo. d : durée tenue ; la chute vient après.
export function note(nom, m, d, v = .8, sr = 44100) {
    const I = INSTRUMENTS[nom] || INSTRUMENTS.velours, f = hz(m), [a0, crete, tau, pal, rel] = I.env, att = Math.min(a0, d * .5), n = Math.ceil((d + rel * 1.5) * sr), G = new Float32Array(n), R = new Float32Array(n), B = 32;
    const osc = [...I.o, ...(I.plus || [])].map(([o, r, det, g, p]) => ({ t: table(o, Math.min(f * r, sr * .4), sr), ph: (det * 97 + r * 311 + m * 53 & 2047), inc: f * r * 2 ** (det / 1200) / sr * TT, gl: g * Math.cos((p + 1) * Math.PI / 4), gr: g * Math.sin((p + 1) * Math.PI / 4), actif: f * r < sr * .45 }));
    for (let i = 0; i < n; i += B) { // hauteur mise à jour par blocs (vibrato, glissé)
        const t = i / sr; let k = 1; if (I.vib) { const [pf, vt, re] = I.vib, a = Math.min(1, Math.max(0, (t - re) / .3)); k = 2 ** (a * pf * Math.sin(TAU * vt * t) / 1200); } if (I.glisse) k *= 1 + I.glisse[0] * Math.exp(-t / I.glisse[1]); const e = Math.min(n, i + B);
        for (const o of osc) { if (!o.actif) continue; const { t: T, gl, gr } = o, inc = o.inc * k; let p = o.ph; for (let j = i; j < e; j++) { const q = p | 0, s = T[q] + (T[q + 1] - T[q]) * (p - q); G[j] += s * gl; R[j] += s * gr; p += inc; if (p >= TT) p -= TT; } o.ph = p; }
    }
    if (I.fm) { const { r, i0, i1, t: tf, g } = I.fm; let p = 0, q = 0; const a = f / sr * TT, b = f * r / sr * TT, c = Math.exp(-1 / (tf * sr)); let x = (i0 - i1) * v; const y = i1 * (.4 + v * .6); for (let i = 0; i < n; i++) { x *= c; const mo = sin[q | 0] * (x + y) * 325.95; let z = p + mo; z -= Math.floor(z / TT) * TT; const s = sin[z | 0] * g * .707; G[i] += s; R[i] += s; p += a; if (p >= TT) p -= TT; q += b; if (q >= TT) q -= TT; } }
    if (I.formants) { const x = G.slice(), y = R.slice(); G.fill(0); R.fill(0); for (const [fr, Q, g] of I.formants) { bande(x, G, fr, Q, g, sr); bande(y, R, fr, Q, g, sr); } }
    if (I.lp) { const [f0, f1, tf, Q] = I.lp(f, v); passeBas(G, f0, f1, tf, Q, sr); passeBas(R, f0, f1, tf, Q, sr); }
    // enveloppe : montée droite, chute vers le palier, puis relâchement
    const c1 = Math.exp(-1 / (tau * sr)), c2 = Math.exp(-1 / (rel / 4 * sr)), na = Math.max(1, Math.floor(att * sr)), nd = Math.floor(d * sr), V = crete * v; let e = 0; for (let i = 0; i < n; i++) { if (i < na) e = i / na; else if (i < nd) e = pal + (e - pal) * c1; else e *= c2; const w = e * V * (i > n - 64 ? (n - i) / 64 : 1); G[i] *= w; R[i] *= w; }
    return [G, R];
}
// filtre d'état variable (Zavalishin) dont la fréquence glisse de f0 vers f1
function passeBas(x, f0, f1, tf, Q, sr) { let a = 0, b = 0, g = 0, h = 0; const k = 1 / Q, c = Math.exp(-32 / (tf * sr)); let u = f0; for (let i = 0; i < x.length; i++) { if (!(i & 31)) { g = Math.tan(Math.PI * Math.min(u, sr * .44) / sr); h = 1 / (1 + g * (g + k)); u = f1 + (u - f1) * c; } const v3 = x[i] - b, v1 = h * (a + g * v3), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = v2; } }
function bande(x, y, f, Q, gain, sr) { let a = 0, b = 0; const k = 1 / Q, g = Math.tan(Math.PI * f / sr), h = 1 / (1 + g * (g + k)); for (let i = 0; i < x.length; i++) { const v3 = x[i] - b, v1 = h * (a + g * v3), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; y[i] += v1 * k * gain * 1.6; } }
function passeHaut(x, f, sr, Q = .7) { let a = 0, b = 0; const k = 1 / Q, g = Math.tan(Math.PI * Math.min(f, sr * .44) / sr), h = 1 / (1 + g * (g + k)); for (let i = 0; i < x.length; i++) { const v3 = x[i] - b, v1 = h * (a + g * v3), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = x[i] - k * v1 - v2; } }

/* ---------- percussions ---------- */
let graine = 1; const hasard = () => { graine = (graine * 16807) % 2147483647; return graine / 1073741823.5 - 1; };
const FR = {
    coup: (x, sr, f0, f1, ch, d, v, T) => { let p = 0; const k = Math.log(f1 / f0) / ch, c = Math.exp(-3 / (d * sr)); let e = v; for (let i = 0; i < x.length; i++) { const t = i / sr, f = t < ch ? f0 * Math.exp(k * t) : f1; p += f / sr; p -= p | 0; const w = T ? 1 - 4 * Math.abs(p - .5) : Math.sin(TAU * p); x[i] += w * e * Math.min(1, i / 40); if (t > .01) e *= c; } },
    souffle: (x, sr, d, v, type, f, Q = .8, a = .001, t0 = 0) => { const n = Math.min(x.length, Math.floor((t0 + a + d * 1.8) * sr)), i0 = Math.floor(t0 * sr), y = new Float32Array(Math.max(0, n - i0)); for (let i = 0; i < y.length; i++) y[i] = hasard(); if (type === "h") passeHaut(y, f, sr, Q); else if (type === "b") { const z = new Float32Array(y.length); bande(y, z, f, Q, 1, sr); y.set(z); } else passeBas(y, f, f, 1, Q, sr); const c = Math.exp(-3.2 / (d * sr)), na = a * sr; let e = v; for (let i = 0; i < y.length; i++) { x[i0 + i] += y[i] * e * Math.min(1, i / na); if (i > na) e *= c; } },
};
const PERC = {
    kick: [.6, (x, s) => { FR.coup(x, s, 172, 47, .075, .34, .95); FR.souffle(x, s, .012, .28, "h", 2800); }],
    kickDur: [.55, (x, s) => { FR.coup(x, s, 230, 44, .06, .3, 1); FR.coup(x, s, 118, 46, .05, .18, .25, 1); FR.souffle(x, s, .016, .3, "b", 3400); }],
    kickDoux: [.5, (x, s) => { FR.coup(x, s, 108, 50, .06, .26, .85); FR.souffle(x, s, .02, .08, "l", 1500); }],
    caisse: [.32, (x, s) => { FR.coup(x, s, 240, 176, .04, .13, .4, 1); FR.souffle(x, s, .17, .4, "h", 1500); FR.souffle(x, s, .06, .3, "b", 3600, 1.2); }],
    clap: [.36, (x, s) => { for (const d of [0, .011, .021]) FR.souffle(x, s, .02, .5, "b", 1500, 1.4, .001, d); FR.souffle(x, s, .16, .55, "b", 1700, 1, .001, .03); }],
    rim: [.09, (x, s) => { FR.coup(x, s, 860, 780, .01, .035, .3, 1); FR.souffle(x, s, .015, .3, "b", 2400, 3); }],
    char: [.08, (x, s) => FR.souffle(x, s, .035, .24, "h", 8200)], ouvert: [.36, (x, s) => FR.souffle(x, s, .19, .19, "h", 7400)],
    shaker: [.12, (x, s) => FR.souffle(x, s, .05, .3, "b", 6200, 1.2, .014)], tom: [.45, (x, s) => FR.coup(x, s, 240, 120, .08, .22, .5)], tomBas: [.5, (x, s) => FR.coup(x, s, 180, 84, .09, .26, .55)],
    conga: [.28, (x, s) => { FR.coup(x, s, 380, 282, .03, .14, .36); FR.souffle(x, s, .01, .12, "b", 1800, 2); }], congaBas: [.32, (x, s) => { FR.coup(x, s, 262, 190, .03, .17, .4); FR.souffle(x, s, .01, .1, "b", 1500, 2); }],
    cymbale: [2.6, (x, s) => FR.souffle(x, s, 1.5, .15, "h", 5200)],
};
export function frappe(nom, sr) { const [d, f] = PERC[nom], x = new Float32Array(Math.ceil(d * sr)); graine = 12345; f(x, sr); return [x, x]; }
export function montee(d, sr) { const n = Math.floor(d * sr), x = new Float32Array(n); graine = 777; let a = 0, b = 0; for (let i = 0; i < n; i++) { const u = i / n, g = Math.tan(Math.PI * 400 * 19 ** u / sr), h = 1 / (1 + g * (g + .6)), v3 = hasard() - b, v1 = h * (a + g * v3), v2 = b + g * v1; a = 2 * v1 - a; b = 2 * v2 - b; x[i] = v1 * u * .34 * Math.min(1, (1 - u) * 40); } return [x, x]; }
export function vague(d, sr) { const n = Math.floor(d * sr), x = new Float32Array(n), y = new Float32Array(n); graine = 31; for (const z of [x, y]) { let l = 0, k = 0; for (let i = 0; i < n; i++) { const u = i / n, e = Math.sin(Math.PI * u) ** 1.5, a = .02 + .16 * e; l += (hasard() - l) * a; k += (l - k) * a; z[i] = k * e * .5; } } return [x, y]; }

/* ---------- effets de fin de chaîne ---------- */
// Réverbération : huit lignes à retard qui se nourrissent les unes les autres (matrice de Householder)
export function salle(gx, dx, sr, duree = 2.2, sombre = .42) {
    const L = [1116, 1277, 1422, 1557, 1687, 1801, 1933, 2053].map((v) => Math.round(v * 1.25 * sr / 44100)), l = L.map((n) => new Float32Array(n)), g = L.map((n) => 10 ** (-3 * n / sr / duree)), z = new Float32Array(8), v = new Float32Array(8), n = gx.length, G = new Float32Array(n), D = new Float32Array(n), p = new Int32Array(8), pr = Math.floor(sr * .014);
    for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < 8; k++) { const y = l[k][p[k]]; z[k] += (y - z[k]) * sombre; v[k] = z[k] * g[k]; s += v[k]; } s *= .25; const a = i >= pr ? gx[i - pr] : 0, b = i >= pr ? dx[i - pr] : 0; for (let k = 0; k < 8; k++) { l[k][p[k]] = v[k] - s + (k & 1 ? b : a) * .5; if (++p[k] === L[k]) p[k] = 0; } G[i] = v[0] - v[2] + v[4] - v[6] + .4 * v[1]; D[i] = v[1] - v[3] + v[5] - v[7] + .4 * v[0]; }
    return [G, D];
}
export function echo(gx, dx, sr, t, retour = .38) { const N = Math.max(1, Math.round(t * sr)), n = gx.length, G = new Float32Array(n), D = new Float32Array(n); let a = 0, b = 0; for (let i = N; i < n; i++) { const x = gx[i - N] + D[i - N] * retour, y = dx[i - N] + G[i - N] * retour; a += (x - a) * .34; b += (y - b) * .34; G[i] = a; D[i] = b; } return [G, D]; }
export function finir(G, D, sr, gain = .72, seuil = .2, taux = 3) { // compresseur doux puis saturation légère : rien ne dépasse
    const at = Math.exp(-1 / (.006 * sr)), re = Math.exp(-1 / (.16 * sr)), p = 1 - 1 / taux, T = Math.tanh(1.38); let e = 0; for (let i = 0; i < G.length; i++) { const a = G[i] * gain, b = D[i] * gain, m = Math.max(Math.abs(a), Math.abs(b)); e = m > e ? m + (e - m) * at : m + (e - m) * re; const k = e > seuil ? (seuil / e) ** p : 1; G[i] = Math.tanh(a * k * 1.9) / T; D[i] = Math.tanh(b * k * 1.9) / T; } return [G, D];
}
export function poser(cible, son, o, v = 1) { const [G, D] = cible, [a, b] = son, i0 = Math.max(0, -o), n = Math.min(a.length, G.length - o); for (let i = i0; i < n; i++) { G[o + i] += a[i] * v; D[o + i] += b[i] * v; } }
export const vide = (n) => [new Float32Array(n), new Float32Array(n)];
