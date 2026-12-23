// Changer la vitesse sans changer la note, et la note sans changer la vitesse (WSOLA).
// On recolle de petits grains de 80 ms à l'endroit où ils se ressemblent le plus : pas de trou, pas de « métal ».
// vitesse : nombre ou fonction (seconde de sortie → vitesse). demiTons : nombre ou fonction (seconde de source → demi-tons).
export function etirer(canaux, sr, { debut = 0, duree, vitesse = 1, demiTons = 0 } = {}) {
    const V = typeof vitesse === "function" ? vitesse : () => vitesse, D = typeof demiTons === "function" ? demiTons : () => demiTons, nc = canaux.length, L = canaux[0].length;
    const saut = Math.round(sr * .04), N = saut * 2, R = Math.round(sr * .009), dec = 8, n = Math.round(duree * sr), Y = canaux.map(() => new Float32Array(n + N)), fen = new Float32Array(N); for (let i = 0; i < N; i++) fen[i] = .5 - .5 * Math.cos(Math.PI * 2 * i / N);
    const mono = nc > 1 ? (i) => canaux[0][i] + canaux[1][i] : (i) => canaux[0][i], positions = []; let p = debut * sr, prec = null; // p : position voulue dans la source
    for (let o = 0; o < n; o += saut) {
        const r = 2 ** (D(p / sr) / 12); let dep = 0;
        if (prec) { // le prochain grain doit prolonger le précédent : corrélation grossière puis fine
            const cible = prec.p + saut * prec.r, c = (d, pas) => { let s = 0, e = 1e-9; for (let i = 0; i < saut; i += pas) { const a = cible + i * prec.r, b = p + d + i * r; if (a < 0 || b < 0 || a >= L || b >= L) continue; const x = mono(a | 0), y = mono(b | 0); s += x * y; e += y * y; } return s / Math.sqrt(e); };
            if (Math.abs(cible - p) > 1 || r !== prec.r) { let m = -1e9; for (let d = -R; d <= R; d += dec) { const s = c(d, 13); if (s > m) { m = s; dep = d; } } const g = dep; for (let d = g - dec; d <= g + dec; d++) { const s = c(d, 3); if (s > m) { m = s; dep = d; } } }
            else dep = cible - p;
        }
        const q = p + dep; positions.push(q / sr);
        for (let k = 0; k < nc; k++) { const x = canaux[k], y = Y[k]; for (let i = 0; i < N; i++) { const s = q + i * r, j = Math.floor(s), f = s - j; if (j < 0 || j + 1 >= L) continue; const w = prec || i >= saut ? fen[i] : 1; y[o + i] += (x[j] * (1 - f) + x[j + 1] * f) * w; } }
        prec = { p: q, r }; p += saut * V(o / sr);
    }
    const pas = saut / sr; return { canaux: Y.map((y) => y.subarray(0, n)), pas, positions, fin: p / sr, ou: (t) => { const i = Math.min(positions.length - 1, Math.max(0, t / pas)), a = i | 0, b = Math.min(positions.length - 1, a + 1); return positions[a] + (positions[b] - positions[a]) * (i - a); } };
}
