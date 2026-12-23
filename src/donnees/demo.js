// Données de démonstration : personnes, morceaux, échos et secondes gardées sont inventés, et SICA le dit à l'écran.
import { PARTITIONS, esquisse } from "../son/esquisses.js";
import FORMES from "./esquisses.json" with { type: "json" };
export const GENS = [
    { id: "kanel", nom: "Kanel", mot: "Techno, seulement la nuit", ville: "Lyon", roles: ["batterie", "basse"] },
    { id: "moha", nom: "Moha Lys", mot: "House organique, basses rondes", ville: "Marseille", roles: ["basse", "accords"] },
    { id: "petitpan", nom: "petit pan", mot: "Lo-fi, pluie, et une voix timide", ville: "Nantes", roles: ["melodie", "accords"] },
    { id: "ondine", nom: "Ondine G.", mot: "Nappes, eau, longues traînes", ville: "Brest", roles: ["accords"] },
    { id: "comet", nom: "Slow Comet", mot: "Future bass, tête en l'air", ville: "Bruxelles", roles: ["accords", "melodie"] },
    { id: "fauve", nom: "Fauve 174", mot: "Drum and bass, peu de sommeil", ville: "Lille", roles: ["batterie", "melodie"] },
    { id: "tess", nom: "Tess K.", mot: "Trap, cherche des voix", ville: "Paris", roles: ["batterie", "basse"] },
    { id: "virgile", nom: "Virgile Néon", mot: "Synthés et routes mouillées", ville: "Toulouse", roles: ["melodie", "basse"] },
    { id: "naye", nom: "Nayé Do", mot: "Percussions avant tout", ville: "Montreuil", roles: ["batterie", "melodie"] },
    { id: "ostrea", nom: "Clément Ostréa", mot: "Un piano, une fenêtre", ville: "Vannes", roles: ["melodie", "accords"] },
    { id: "bobine", nom: "Bobine", mot: "Disco cousu main", ville: "Lens", roles: ["basse", "batterie", "melodie"] },
].map((g) => ({ ...g, demo: true }));
const T = {
    p1: ["comet", "Parachute", "Le premier drop qui a fait frapper ma voisine. Dans le bon sens.", 2], p2: ["moha", "Citronnade", "Une démo d'été. La basse est encore un peu forte, soyez francs.", 3], p3: ["ondine", "Marée basse", "Enregistré sur une plage bretonne, puis étiré pendant une semaine.", 5], p4: ["kanel", "Gare de triage", "134 battements par minute, un synthé, aucune pitié.", 6],
    p5: ["petitpan", "Trois sucres", "Pour les devoirs en retard.", 8], p6: ["fauve", "Ligne 14", "L'heure de pointe, en plus rapide.", 9], p7: ["tess", "Verre pilé", "Il manque une voix. La vôtre ?", 11], p8: ["comet", "Confettis", "Le joyeux du lot.", 13], p9: ["ondine", "Sous le givre", "À jouer quand il neige.", 16], p10: ["moha", "Balcon", "Écrit la fenêtre ouverte.", 18],
    p11: ["petitpan", "Buée", "La bouilloire est dedans, au tout début.", 21], p12: ["kanel", "Sous-station", "Fait pour une seule salle, joué dans aucune.", 25], p13: ["tess", "Ongles rouges", "Le rythme est fini, les mots non.", 28], p14: ["fauve", "Mille pattes", "Beaucoup de pattes, toutes à l'heure.", 33], p15: ["comet", "Queue de comète", "Départ lent, grand ciel.", 36], p16: ["ondine", "Phare", "Une lumière, toutes les douze secondes.", 40],
    p17: ["virgile", "Néon mouillé", "Une route, la nuit, après l'averse.", 4], p18: ["naye", "Marché de nuit", "Congas d'abord, le reste ensuite.", 7], p19: ["ostrea", "Vitrail", "Joué d'une traite, un dimanche.", 12], p20: ["bobine", "Kermesse", "Pour danser à côté de la buvette.", 15],
};
const ECHOS = {
    p1: [[.36, "ici. ICI."], [.7, "mon chat a quitté la pièce"]], p2: [[.2, "ça sent le mois de juin"], [.55, "la basse est très bien, garde-la"]], p3: [[.3, "c'est une mouette ?"], [.62, "j'ai arrêté de travailler"]], p4: [[.42, "aucune pitié, je confirme"]], p5: [[.15, "devoirs : pas faits"], [.5, "troisième fois ce soir"]], p6: [[.4, "j'ai raté ma station"]], p7: [[.33, "j'ai une voix pour ça"], [.78, "moi aussi, appelle"]], p8: [[.45, "des confettis partout"]], p9: [[.25, "il a neigé. ça a marché."]], p10: [[.5, "les voisins dansent"]],
    p11: [[.06, "la bouilloire !"], [.6, "il fait chaud ici"]], p12: [[.35, "viens la jouer dans ma cuisine"]], p13: [[.48, "attendez…"]], p14: [[.52, "combien de pattes ?"]], p15: [[.4, "grand ciel, en effet"]], p16: [[.31, "j'ai compté douze. c'est vrai."]], p17: [[.34, "essuie-glaces en rythme"]], p18: [[.22, "je veux ce goûter"], [.6, "les congas, là"]], p19: [[.5, "on entend la chaise"], [.72, "silence dans la maison"]], p20: [[.44, "ma tante a levé les bras"]],
};
const u8 = (s) => { const b = atob(s), r = new Float32Array(b.length); for (let i = 0; i < r.length; i++) r[i] = b.charCodeAt(i) / 255; return r; }, JOUR = 864e5;
const hache = (x, k) => { const v = Math.sin(x * 91.7 + k * 47.3) * 9301; return v - Math.floor(v); };
// des secondes gardées inventées, resserrées autour des passages forts
const gardees = (k, duree, fort, n) => Array.from({ length: n }, (_, i) => { const c = [fort + 4, fort + 9, duree * .3][Math.floor(hache(i, k) * 2.6)]; return [Math.min(duree - 1, Math.max(.5, c + (hache(i + 50, k) - .5) * 9)), .25 + .75 * hache(i + 99, k)]; });
export function morceauxDemo(maintenant) {
    const M = Object.entries(T).map(([id, [auteur, titre, desc, j]], i) => { const e = esquisse(id), f = FORMES[id]; return { id, auteur, titre, desc, genre: e.genre, date: maintenant - j * JOUR, demo: true, source: "partition", bpm: e.bpm, surTempo: ["Ambient"].includes(e.genre) ? .1 : 1, un: 0, cle: e.cle, surCle: 1, duree: e.duree, forme: [u8(f.f[0]), u8(f.f[1])], energie: f.e, clarte: f.c, fort: f.fort, melodie: e.melodie, accords: e.accords, presences: { batterie: e.sections.some((s) => s.d) ? 1 : 0, basse: e.sections.some((s) => s.b) ? 1 : 0, accords: 1, melodie: e.mel ? 1 : 0 }, echos: (ECHOS[id] || []).map(([u, t]) => ({ s: u * e.duree, t })), gardees: gardees(i + 1, e.duree, f.fort, 6 + Math.floor(hache(i, 3) * 14)) }; });
    return M;
}
// Greffes de démonstration : la partition est écrite en « degrés », comme les morceaux
export const GREFFES_DEMO = [
    { id: "g1", parent: "p7", auteur: "petitpan", titre: "Verre pilé, une voix", desc: "J'ai fredonné par-dessus, dans le bus.", mesure: 8, role: "voix", inst: "choeur", mes: 16, mel: "5.6 4.2 3.4 1.4 | 3.6 2.2 1.8 | 5.6 4.2 3.4 5.4 | 6.4 5.4 4.8", base: 0, j: 6 },
    { id: "g2", parent: "g1", auteur: "ostrea", titre: "Verre pilé, à deux", desc: "Un piano qui répond à la voix.", mesure: 16, role: "mélodie", inst: "piano", mes: 12, mel: "-.8 8.2 7.2 5.4 | -.8 3.2 5.2 8.4 | -.8 10.2 8.2 7.4 | -.4 5.4 4.4 2.4", base: 0, j: 3 },
    { id: "g3", parent: "p7", auteur: "comet", titre: "Verre poli", desc: "Au milieu, je prends la route de gauche.", mesure: 20, role: "suite", inst: "soie", mes: 12, efface: true, mel: "8.3 7.3 5.4 3.6 | 6.3 5.3 3.4 1.6 | 8.3 7.3 5.4 10.6 | 9.4 7.4 5.8", base: 0, j: 4, plein: true },
    { id: "g4", parent: "p11", auteur: "ondine", titre: "Buée, fenêtre ouverte", desc: "J'ai laissé entrer l'air.", mesure: 4, role: "accords", inst: "verre", mes: 18, mel: "10.8 9.8 | 8.16 | 12.8 10.8 | 9.12 -.4", base: 0, j: 9 },
    { id: "g5", parent: "p4", auteur: "virgile", titre: "Gare de triage, dernière rame", desc: "Une lumière au bout du quai.", mesure: 16, role: "mélodie", inst: "soie", mes: 12, mel: "8.8 7.4 5.4 | 6.12 5.4 | 8.8 10.8 | 9.6 8.2 7.8", base: 0, j: 2 },
    { id: "g6", parent: "p19", auteur: "naye", titre: "Vitrail, avec les mains", desc: "Des congas, tout doucement.", mesure: 8, role: "batterie", inst: "conga", mes: 14, perc: [[0, "congaBas", .7], [3, "conga", .5], [6, "conga", .8], [8, "congaBas", .5], [11, "conga", .6], [12, "conga", .9], [14, "shaker", .8], [2, "shaker", .6], [10, "shaker", .7]], j: 5 },
];
// Brouillons de démonstration : de vrais morceaux auxquels il manque une partie, à adopter
export const BROUILLONS_DEMO = [
    { id: "b1", de: "p13", auteur: "tess", titre: "Ongles rouges, sans les mots", manque: "melodie", parties: ["batterie", "basse", "accords"], ans: 2, mot: "Le rythme est fini depuis deux ans. Je n'ai jamais trouvé l'air." },
    { id: "b2", de: "p2", auteur: "moha", titre: "Citronnade, avant les glaçons", manque: "basse", parties: ["batterie", "accords", "melodie"], ans: 1, mot: "La basse d'origine était trop forte, je l'ai jetée. À vous." },
    { id: "b3", de: "p19", auteur: "ostrea", titre: "Vitrail, main gauche", manque: "melodie", parties: ["accords", "basse"], ans: 4, mot: "La main gauche tourne en rond. Il lui faut une main droite." },
    { id: "b4", de: "p17", auteur: "virgile", titre: "Néon, moteur coupé", manque: "batterie", parties: ["basse", "accords", "melodie"], ans: 3, mot: "Pas de batterie, donc pas de route." },
];
