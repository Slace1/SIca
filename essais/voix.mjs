// Une fausse voix qui fredonne : un peu fausse, plus lente ou plus rapide, avec vibrato, glissés, souffle et bruit de pièce.
export const alea = (g) => () => { g = (g * 1103515245 + 12345) & 0x7fffffff; return g / 0x7fffffff; };
export function fredonne(notes, sr, { vitesse = 1, transpose = 0, h = alea(1), fausse = .25, bruit = .01 } = {}) {
    const t0 = notes[0][0], fin = (notes.at(-1)[0] + notes.at(-1)[1] - t0) / vitesse + .5, x = new Float32Array(Math.floor(fin * sr)), F = new Float32Array(x.length), A = new Float32Array(x.length); let derive = 0;
    for (const [t, d, m] of notes) { derive += (h() - .5) * .08; const f = 440 * 2 ** ((m + transpose + derive + (h() - .5) * 2 * fausse - 69) / 12), a = Math.floor((.25 + (t - t0) / vitesse + (h() - .5) * .05) * sr), b = Math.min(x.length, a + Math.floor(d / vitesse * sr * (.82 + h() * .14))); for (let i = Math.max(0, a); i < b; i++) { F[i] = f; A[i] = Math.min(1, (i - a) / (sr * .03), (b - i) / (sr * .05)); } }
    let f = 0, ph = 0, am = 0, r1 = 0; const vb = 4.8 + h(), pf = .25 + h() * .25; for (let i = 0; i < x.length; i++) { if (F[i]) f = f ? f + (F[i] - f) * (1 - Math.exp(-1 / (.022 * sr))) : F[i]; am += (A[i] - am) * .004; const v = f * 2 ** (pf * Math.sin(2 * Math.PI * vb * i / sr) / 12); ph += v / sr; let s = 0; for (let n = 1; n < 9 && v * n < sr / 2; n++) s += Math.sin(2 * Math.PI * n * ph) / n ** 1.5 * (n * v > 500 && n * v < 900 ? 1.5 : 1); r1 += ((h() - .5) - r1) * .2; x[i] = s * am * .22 + (h() - .5) * bruit + r1 * bruit * 2 * am; }
    return x;
}
