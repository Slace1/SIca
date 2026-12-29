// Les morceaux connus de SICA, qu'ils viennent de la démonstration, de l'appareil ou du serveur.
import { lire, ecrire, garder, oublier, tous, prevenir } from "./stockage.js"; import { GENS, morceauxDemo, GREFFES_DEMO, BROUILLONS_DEMO } from "./demo.js"; import { lireDegres, accompagner } from "../son/greffe.js"; import { silhouette } from "../son/analyse.js";
const M = new Map(); let ordre = [], gensServeur = new Map();
export const moi = () => ({ id: "moi", nom: lire("nom", "") || "Toi", mot: lire("mot", ""), ville: lire("ville", ""), moi: true });
export const qui = (id) => (id === "moi" ? moi() : GENS.find((g) => g.id === id) || gensServeur.get(id) || { id, nom: "Artiste", mot: "", ville: "" });
// Dès que le serveur a de la vraie musique, les artistes inventés de la démonstration se retirent.
const vraie = () => { let n = 0; for (const m of M.values()) if (!m.parent && (n += m.serveur ? 1 : m.externe ? 5 / 3 : 0) > 4.9) return true; return false; };
export const gens = () => [...(vraie() ? [] : GENS), ...gensServeur.values()];
// Avec qui l'on peut jouer : jamais les artistes d'Audius, ils n'ont pas de compte ici et on ne leur prête aucune boucle.
export const partenaires = () => { const l = [...gensServeur.values()].filter((g) => !String(g.id).startsWith("au-")); return l.length ? l : GENS; };
export const ajouterGens = (l) => l.forEach((g) => gensServeur.set(g.id, g));
export const trouver = (id) => M.get(id);
export const morceaux = ({ racines = false, brouillons = false } = {}) => ((v) => ordre.map((i) => M.get(i)).filter((m) => m && !(v && m.demo)))(vraie()).filter((m) => (!racines || !m.parent) && (brouillons || !m.brouillon));
export const enfants = (id) => ordre.map((i) => M.get(i)).filter((m) => m?.parent === id);
export const lignee = (id) => { const r = []; for (let m = M.get(id), g = 0; m && g < 40; m = m.parent ? M.get(m.parent) : null, g++) r.unshift(m); return r; };
export const racine = (id) => lignee(id)[0];
export const arbre = (id) => { const r = racine(id), f = (m) => ({ m, b: enfants(m.id).map(f) }); return r && f(r); };
export const taille = (id) => { const c = (n) => 1 + n.b.reduce((s, x) => s + c(x), 0), a = arbre(id); return a ? c(a) - 1 : 0; };
// Qui joue à cette seconde ? La première personne est celle du morceau d'origine, sauf si une greffe l'a effacé.
export function quiJoue(id, s) { let r = []; for (const m of lignee(id)) { const c = m.couche; if (!c) { r = [{ id: m.auteur, role: "origine" }]; continue; } if (c.efface && s >= c.debut) r = []; if (s >= c.debut && s <= c.debut + c.duree) r.push({ id: m.auteur, role: c.role }); } return r; }
// La silhouette d'une greffe : celle du parent, épaissie là où la couche a été posée
function formeGreffe(p, m) { const n = p.forme[0].length, k = Math.max(p.duree, m.duree), F = [new Float32Array(n), new Float32Array(n)], c = m.couche, notes = c.notes || []; for (let i = 0; i < n; i++) { const t = i / n * k, u = t / p.duree * n | 0, dans = t >= c.debut && t <= c.debut + c.duree; for (const q of [0, 1]) { let v = c.efface && t >= c.debut ? 0 : p.forme[q][u] ?? 0; if (dans) { let e = c.enveloppe ? c.enveloppe[Math.min(c.enveloppe.length - 1, Math.floor((t - c.debut) / c.duree * c.enveloppe.length))] : 0; if (!c.enveloppe) for (const [a, d, , f] of notes) { const w = t - c.debut - a; if (w >= -.05 && w < d + .2) e = Math.max(e, (f ?? .8) * Math.exp(-Math.max(0, w) * 1.2)); } v = Math.min(1, v * (c.efface ? 0 : .85) + e * (q ? .62 : c.role === "basse" || c.efface ? .7 : .2)); } F[q][i] = v; } } return F; }
export const habiller = (m) => { const p = M.get(m.parent); if (!p) return m; const c = m.couche; return { ...m, genre: m.genre || p.genre, bpm: p.bpm, surTempo: p.surTempo, un: p.un, cle: p.cle, surCle: p.surCle, accords: p.accords, duree: c.efface ? c.debut + c.duree : Math.max(p.duree, c.debut + c.duree), energie: Math.min(1, p.energie + .02), clarte: p.clarte, fort: Math.max(p.fort, c.debut), melodie: c.notes && c.role !== "batterie" ? c.notes.filter((n) => typeof n[2] === "number" && !n[4]).map(([t, d, h]) => [t + c.debut, d, h]) : p.melodie, presences: { ...p.presences, ...(c.role === "voix" || c.role === "mélodie" ? { melodie: 1 } : c.role === "basse" ? { basse: 1 } : c.role === "batterie" ? { batterie: 1 } : {}) } }; };
export function inserer(m, devant = true) { if (m.parent && !m.bpm) m = habiller(m); if (m.parent && !m.forme) { const p = M.get(m.parent); if (p) m.forme = formeGreffe(p, m); } if (!M.has(m.id)) ordre = devant ? [m.id, ...ordre] : [...ordre, m.id]; M.set(m.id, m); return m; }
export async function publier(m) { inserer(m); if (!m.demo && !m.serveur) await garder("morceaux", m.id, m); prevenir(); return M.get(m.id); }
export async function retirer(id) { const m = M.get(id); if (!m) return; M.delete(id); ordre = ordre.filter((x) => x !== id); await oublier("morceaux", id); if (m.couche?.cleSon) await oublier("sons", m.couche.cleSon); if (m.cleSon) await oublier("sons", m.cleSon); prevenir(); }
export const retirerServeur = () => { for (const m of [...M.values()]) if (m.serveur) { M.delete(m.id); ordre = ordre.filter((x) => x !== m.id); } };
export async function charger() {
    const t = Date.now(); morceauxDemo(t).sort((a, b) => a.date - b.date).forEach((m) => inserer(m));
    for (const g of GREFFES_DEMO) { const p = M.get(g.parent); if (!p) continue; const B = 240 / p.bpm, debut = g.mesure * B, tot = g.mes * B; let notes = []; if (g.perc) for (let m = 0; m < g.mes; m++) for (const [i, n, v] of g.perc) notes.push([m * B + i * B / 16, .2, "p", v, n]); else { const l = lireDegres(g.mel, p.cle, B / 16); for (let o = 0; o < tot - .01; o += l.long) for (const [a, d, h, v] of l.notes) if (o + a < tot) notes.push([o + a, d, h, v]); } if (g.plein) notes = accompagner(notes, tot, B, p.accords.slice(g.mesure), p.cle); inserer({ id: g.id, parent: g.parent, auteur: g.auteur, titre: g.titre, desc: g.desc, date: t - g.j * 864e5, demo: true, source: "greffe", couche: { auteur: g.auteur, role: g.role, debut, duree: tot, inst: g.inst, notes, gain: 1, efface: !!g.efface }, echos: [], gardees: [] }); }
    for (const b of BROUILLONS_DEMO) { const p = M.get(b.de); inserer({ ...p, id: b.id, de: b.de, auteur: b.auteur, titre: b.titre, desc: b.mot, date: t - b.ans * 365 * 864e5, brouillon: true, demo: true, parties: b.parties, manque: b.manque, melodie: b.manque === "melodie" ? [] : p.melodie, presences: { ...p.presences, [b.manque]: 0 }, echos: [], gardees: [] }); }
    try { const l = await tous("morceaux"), reste = l.sort((a, b) => a.date - b.date); for (let k = 0; k < 5 && reste.length; k++) for (const m of [...reste]) if (!m.parent || M.has(m.parent)) { inserer(m); reste.splice(reste.indexOf(m), 1); } } catch { /* rien de gardé */ }
    prevenir();
}
export { silhouette };

/* ---------- ce que l'on ressent : secondes gardées et échos ---------- */
export const gardees = (m) => [...(m.gardees || []).map((g) => [...g, 0]), ...(lire("gardees", {})[m.id] || []).map((g) => [...g, 1])];
export const rappels = { seconde: null, echo: null };
export const garderSeconde = (m, s, f) => { rappels.seconde?.(m, s, f); const g = lire("gardees", {}); ecrire("gardees", { ...g, [m.id]: [...(g[m.id] || []), [s, f, Date.now()]] }); prevenir(); };
export const echos = (m) => [...(m.echos || []).map((e) => ({ ...e, moi: 0 })), ...(lire("echos", {})[m.id] || []).map((e) => ({ ...e, moi: 1 }))];
export const poserEcho = (m, s, t) => { rappels.echo?.(m, s, t); const g = lire("echos", {}); ecrire("echos", { ...g, [m.id]: [...(g[m.id] || []), { s, t }] }); prevenir(); };
export const moments = () => Object.entries(lire("gardees", {})).flatMap(([id, l]) => l.map(([s, f, d]) => ({ m: M.get(id), s, f, d }))).filter((x) => x.m).sort((a, b) => (b.d || 0) - (a.d || 0));
// Chaleur : où les gens ont appuyé, lissé sur une seconde et demie. Le cœur : les huit mesures les plus chaudes.
const cacheC = new Map();
export function chaleur(m, n = 320) { const g = gardees(m), k = m.id + "/" + g.length + "/" + n; if (cacheC.has(k)) return cacheC.get(k); const c = new Float32Array(n), l = 1.6; let mx = 0; for (let i = 0; i < n; i++) { const t = (i + .5) / n * m.duree; for (const [s, f] of g) { const d = (t - s) / l; if (d > -4 && d < 4) c[i] += f * Math.exp(-.5 * d * d); } mx = Math.max(mx, c[i]); } if (mx) for (let i = 0; i < n; i++) c[i] /= mx; cacheC.set(k, c); return c; }
export function coeur(m, mesures = 8) { const g = gardees(m); if (g.length < 3) return null; const B = 240 / (m.bpm || 120), w = Math.min(m.duree, Math.max(10, Math.min(20, B * mesures))); let b = null, bs = -1; for (let k = 0; ; k++) { const a = (m.un || 0) + k * B; if (a + w > m.duree + .1) break; let s = 0; for (const [t, f] of g) if (t >= a && t < a + w) s += f; if (s > bs) { bs = s; b = a; } } return b == null ? null : { debut: b, fin: Math.min(m.duree, b + w), part: bs / g.reduce((s, x) => s + x[1], 0), total: g.length }; }

/* ---------- le nom de l'artiste, dévoilé en huit secondes ---------- */
const ecoute = {}; export const connu = (m) => m.auteur === "moi" || lire("connus", []).includes(m.id); export const reveler = (m) => ecrire("connus", [...new Set([...lire("connus", []), m.id])]);
export const ecouter = (m, dt) => { if (connu(m)) return 1; ecoute[m.id] = (ecoute[m.id] || 0) + dt; if (ecoute[m.id] < 8) return ecoute[m.id] / 8; reveler(m); return 1; };
export const devoile = (nom, k) => [...nom].map((c, i) => (c === " " || i / nom.length < k ? c : "∿")).join("");

/* ---------- place dans le ciel et voisins ---------- */
const h1 = (s) => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; };
export const place = (m) => { const v = m.surTempo > .3 ? (Math.min(180, Math.max(60, m.bpm)) - 60) / 120 : .02, x = Math.min(.97, Math.max(.03, .12 + .55 * v + .35 * (m.energie - .4) + (h1(m.id) - .5) * .08)), jour = (m.cle?.mineur ? .2 : .68) + (m.clarte - .3) * .5 + (h1(m.id + "y") - .5) * .22; return [x, Math.min(.95, Math.max(.05, jour))]; };
export const minutes = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, "0")}`;
export const aller = (h) => { location.hash = h; };
export const nouvelId = (p = "m") => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
