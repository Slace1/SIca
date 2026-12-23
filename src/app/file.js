// L'ordre du courant. SICA prépare la suite pour que les tonalités et les tempos s'accordent, sans tourner en rond :
// un morceau sur quatre est choisi loin de ce qu'on vient d'entendre.
import { morceaux, trouver, place } from "../donnees/catalogue.js"; import { accord, courant } from "../son/lecteur.js"; import { ecartCles } from "../son/analyse.js"; import { cielDe } from "./ciels.js";
export const PPS = 21; // pixels par seconde
const long = (m) => Math.max(700, Math.min(9000, m.duree * PPS)), recouvre = (m) => Math.min(m.duree * .3, (m.surTempo ?? 1) > .3 ? 16 * 60 / m.bpm : 4);
export const memoire = { ruban: null, pos: 0, i: 0 };
export function suite(id, vus) { const a = trouver(id), n = vus.length, surprise = n % 4 === 3; let b = null, bs = 1e9; for (const m of morceaux()) { if (m.id === id) continue; const r = vus.lastIndexOf(m.id), age = r < 0 ? 99 : n - r; if (age < 7 && morceaux().length > 9) continue; const ac = accord(a.bpm, m.bpm), reg = (a.surTempo ?? 1) > .3 && (m.surTempo ?? 1) > .3; let s = ecartCles(a.cle, m.cle) * .5 + (reg ? (ac ? Math.abs(Math.log2(ac.r)) * 4 : 1.4) : .9) + (m.genre === a.genre ? .9 : 0) + (cielDe(m) === cielDe(a) ? .7 : 0) + 3 / age + (m.parent ? .7 : 0) + Math.random() * .8; if (surprise) s = Math.random() * 3 + (m.genre === a.genre ? 2 : 0) + 3 / age + (cielDe(m) === cielDe(a) ? 1 : 0); if (s < bs) { bs = s; b = m; } } return b.id; }
const entree = (m, y) => ({ id: m.id, y, L: long(m), R: recouvre(m) * long(m) / m.duree });
export function ruban(id) { const l = [entree(trouver(id), 0)]; return allonger(l, 3); }
export function allonger(l, n) { while (l.length < n) { const d = l.at(-1), m = trouver(suite(d.id, l.map((e) => e.id))); l.push(entree(m, d.y + d.L - d.R)); } return l; }
// remplacer ce qui vient après l'entrée i (détour vers plus calme ou plus vif, ou envie précise)
export function devier(l, i, id) { l.length = i + 1; const d = l[i]; l.push(entree(trouver(id), d.y + d.L - d.R)); return allonger(l, i + 4); }
export function changer(l, i, id) { const e = l[i], m = trouver(id); l[i] = entree(m, e.y); l.length = i + 1; return allonger(l, i + 4); }
// entrer dans un morceau précis, à une seconde précise
export function entrer(id, s = 0) { const m = trouver(id); if (!m) return; memoire.ruban = ruban(id); memoire.i = 0; memoire.pos = Math.max(0, s) / m.duree * memoire.ruban[0].L; memoire.neuf = { id, s }; }
export function voisins(id, vus = []) { const p = trouver(id), [a, b] = place(p), n = [null, null]; for (const k of [0, 1]) { let m = 1e9; for (const q of morceaux()) { if (q.id === id || vus.slice(-5).includes(q.id) || q.parent === id || p.parent === q.id) continue; const [e, f] = place(q), d = (e - a) * (k ? 1 : -1); if (d < .035) continue; const s = d + Math.abs(f - b) * .4; if (s < m) { m = s; n[k] = q; } } } return n; }
// quand on quitte l'écran du courant, la musique continue : on avance dans la file sans le dessin
export function avancerSansEcran() { if (!memoire.ruban) return; memoire.i++; allonger(memoire.ruban, memoire.i + 3); memoire.pos = memoire.ruban[memoire.i].y; courant.enchainer(memoire.ruban[memoire.i].id, { geste: false }).catch(() => { }); }
