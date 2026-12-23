// Le dessin de l'onde, commun au courant, à l'arbre, aux vignettes et à la vidéo du cœur.
import { css } from "./ciels.js";
export const lireForme = (F, u) => { const n = F.length - 1, p = Math.max(0, Math.min(n - 1e-3, u * n)), i = p | 0; return F[i] + (F[i + 1] - F[i]) * (p - i); };
// soie : treize fils de chaque côté d'un axe qui ondule. M = demi-largeurs, CX = axe, le long de `n` points espacés de S.
export function soie(x, M, CX, y0, S, s, T, pos, coul, H, seuil, nuit, NB = 13) {
    const n = M.length; if (nuit > .5) { x.save(); x.globalCompositeOperation = "lighter"; }
    const gr = x.createLinearGradient(0, 0, 0, H), k = seuil / H; gr.addColorStop(0, css(coul, .5)); gr.addColorStop(Math.max(0, k - .01), css(coul, .95)); gr.addColorStop(Math.min(1, k + .01), css(coul, .62)); gr.addColorStop(1, css(coul, .24)); x.strokeStyle = gr;
    for (let h = 0; h < NB; h++) { const z = (h + 1) / NB, zz = z ** .85; x.beginPath(); for (let i = 0; i < n; i++) { const y = y0 + i * S, w = pos + y, X = CX[i] + s * (M[i] * zz + 2 + Math.sin(w * .021 + h * .7 + T * 1.3) * 5 * z * (M[i] > 8 ? 1 : .15)); i ? x.lineTo(X, y) : x.moveTo(X, y); } x.lineWidth = h === NB - 1 ? 2.2 : 1.2; x.stroke(); }
    x.beginPath(); for (let i = 0; i < n; i++) x.lineTo(CX[i] + s * M[i], y0 + i * S); for (let i = n - 1; i >= 0; i--) x.lineTo(CX[i], y0 + i * S);
    const f = x.createLinearGradient(0, 0, 0, H); f.addColorStop(0, css(coul, .18)); f.addColorStop(Math.max(0, k - .005), css(coul, .42)); f.addColorStop(Math.min(1, k + .005), css(coul, .17)); f.addColorStop(1, css(coul, .05)); x.fillStyle = f; x.fill(); if (nuit > .5) x.restore();
}
// petite onde couchée, pour les listes
export function vignette(c, m, { b = "#0c86d6", r = "#e0329f", debut = 0, fin = 1, marque } = {}) { const K = Math.min(2, devicePixelRatio || 1), W = c.width = c.clientWidth * K, H = c.height = c.clientHeight * K, x = c.getContext("2d"); if (!m?.forme || !W) return; const [G, A] = m.forme, p = 3 * K; for (let i = 0; i < W; i += p) { const u = i / W, d = u >= debut && u <= fin; x.globalAlpha = d ? 1 : .28; const g = lireForme(G, u) * H * .48, a = lireForme(A, u) * H * .48; x.fillStyle = b; x.fillRect(i, H / 2 - g, p * .66, g); x.fillStyle = r; x.fillRect(i, H / 2, p * .66, a); } x.globalAlpha = 1; if (marque != null) { x.fillStyle = getComputedStyle(c).color; x.fillRect(marque * W - K, 0, 2 * K, H); } }
