// Transformée de Fourier rapide (radix 2) sur des tableaux typés. Une instance par taille.
export class FFT {
    constructor(n) {
        this.n = n; this.cos = new Float32Array(n / 2); this.sin = new Float32Array(n / 2); this.inv = new Uint32Array(n);
        for (let i = 0; i < n / 2; i++) { this.cos[i] = Math.cos(2 * Math.PI * i / n); this.sin[i] = Math.sin(2 * Math.PI * i / n); }
        const bits = Math.log2(n);
        for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); this.inv[i] = r; }
        this.re = new Float32Array(n); this.im = new Float32Array(n);
        this.fen = new Float32Array(n); for (let i = 0; i < n; i++) this.fen[i] = .5 - .5 * Math.cos(2 * Math.PI * i / n);
    }
    // module du spectre de x[debut..debut+n], fenêtre de Hann appliquée ; hors du signal : zéro
    module(x, debut, sortie) {
        const { n, re, im, cos, sin, inv, fen } = this;
        for (let i = 0; i < n; i++) { const j = inv[i], p = debut + j; re[i] = p >= 0 && p < x.length ? x[p] * fen[j] : 0; im[i] = 0; }
        for (let t = 2; t <= n; t <<= 1) {
            const m = t >> 1, saut = n / t;
            for (let i = 0; i < n; i += t) for (let j = 0, k = 0; j < m; j++, k += saut) {
                const a = i + j, b = a + m, c = cos[k], s = sin[k], xr = re[b] * c + im[b] * s, xi = im[b] * c - re[b] * s;
                re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
            }
        }
        const d = 2 / n; for (let i = 0; i <= n / 2; i++) sortie[i] = Math.hypot(re[i], im[i]) * d;
        return sortie;
    }
}
export const souffle = () => new Promise((r) => setTimeout(r)); // rend la main à l'écran pendant un long calcul
export const borne = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mediane = (t) => { const s = [...t].sort((a, b) => a - b); return s.length ? s[s.length >> 1] : 0; };

// mono, puis division du nombre de points par k (filtre passe-bas FIR court contre le repliement)
export function reduire(canaux, k) {
    const n = canaux[0].length, m = Math.floor(n / k), y = new Float32Array(m), c = canaux.length;
    if (k === 1 && c === 1) return canaux[0];
    const L = k === 1 ? 1 : 8 * k + 1, h = new Float32Array(L), mi = (L - 1) / 2; let s = 0;
    for (let i = 0; i < L; i++) { const t = i - mi, f = .9 / k; h[i] = (t ? Math.sin(Math.PI * t * f) / (Math.PI * t) : f) * (L > 1 ? .54 + .46 * Math.cos(Math.PI * t / (mi || 1)) : 1); s += h[i]; }
    for (let i = 0; i < L; i++) h[i] /= s * c;
    for (let j = 0; j < m; j++) { let v = 0; const o = j * k - mi; for (let q = 0; q < c; q++) { const x = canaux[q]; for (let i = 0; i < L; i++) { const p = o + i; if (p >= 0 && p < n) v += x[p] * h[i]; } } y[j] = v; }
    return y;
}
