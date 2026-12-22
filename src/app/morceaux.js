// Ce que toutes les vues de l'application partagent : les morceaux, ce qu'on a entendu, ce qui a résonné.
import { Posts, lire, ecrire, Echos, Resonances } from "../dummyData";
let publies = [];
export const morceaux = () => [...publies, ...Posts];
export const deposer = (p) => { publies = [p, ...publies]; };
export const trouver = (id) => morceaux().find((p) => p.id === id);
export const aller = (h) => { location.hash = h; };
export const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

// L'artiste se dévoile en écoutant : huit secondes pour lire son nom en entier.
const ecoute = {};
export const connu = (p) => p.userId === "me" || lire("connus", []).includes(p.id);
export const ecouter = (p, dt) => { if (connu(p)) return 1; ecoute[p.id] = (ecoute[p.id] || 0) + dt; if (ecoute[p.id] < 8) return ecoute[p.id] / 8; reveler(p); return 1; };
export const reveler = (p) => ecrire("connus", [...new Set([...lire("connus", []), p.id])]);
export const devoile = (nom, k) => [...nom].map((c, i) => (c === " " || i / nom.length < k ? c : "∿")).join("");

// Résonances et échos : toujours attachés à un instant (de 0 à 1) du morceau.
export const resonances = (p) => [...Resonances(p).map((r) => [...r, 0]), ...(lire("reson", {})[p.id] || []).map((r) => [...r, 1])];
export const faireResonner = (p, u, f) => { const r = lire("reson", {}); ecrire("reson", { ...r, [p.id]: [...(r[p.id] || []), [u, f]] }); ecrire("likes", [...new Set([...lire("likes", []), p.id])]); };
export const echos = (p) => [...(Echos[p.id] || []).map((e) => [...e, 0]), ...(lire("echos", {})[p.id] || []).map((e) => [...e, 1])];
export const faireEcho = (p, u, t) => { const e = lire("echos", {}), c = lire("com", {}); ecrire("echos", { ...e, [p.id]: [...(e[p.id] || []), [u, t]] }); ecrire("com", { ...c, [p.id]: [...(c[p.id] || []), t] }); };
export const moments = () => Object.entries(lire("reson", {})).flatMap(([id, l]) => l.map(([u, f]) => ({ p: trouver(id), u, f }))).filter((m) => m.p).reverse();
