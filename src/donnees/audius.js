// La vraie musique sans serveur : le téléphone parle directement au catalogue ouvert d'Audius.
// Rien n'est copié : SICA écoute le morceau une fois pour le comprendre, puis garde seulement sa fiche sur l'appareil.
import { lire, ecrire, prevenir } from "./stockage.js"; import { publier, ajouterGens, morceaux, trouver, retirer, enfants } from "./catalogue.js"; import { memoire } from "../app/file.js"; import { analyser } from "../son/analyse.js"; import { decoder, courant } from "../son/lecteur.js";
const A = "https://api.audius.co/v1", APP = "app_name=SICA"; export const direct = () => !!window.SICA_DIRECT, compteLocal = () => direct() && !!lire("compteLocal", null);
export const creerCompteLocal = (d) => { for (const k of ["nom", "mot", "ville"]) if (d[k]?.trim()) ecrire(k, d[k].trim()); ecrire("compteLocal", Date.now()); prevenir(); };
const demander = async (c) => { let r; try { r = await fetch(`${A}${c}${c.includes("?") ? "&" : "?"}${APP}`, { signal: AbortSignal.timeout?.(20000) }); } catch { throw new Error("Audius ne répond pas. Vérifie ta connexion."); } if (!r.ok) throw new Error("Audius a répondu " + r.status + "."); return (await r.json()).data || []; };
// Les styles proposés. « genre » : un rayon d'Audius. « q » : pas de rayon, donc plusieurs recherches, limitées à l'électronique. « bpm » : la plage de tempo habituelle.
export const STYLES = { "Électro": { genre: "Electronic" }, "Hardstyle": { genre: "Hardstyle", bpm: [140, 180] }, "Hard techno": { q: ["hard techno", "hardtechno", "schranz", "industrial techno", "peak time techno"], bpm: [138, 172] }, "Techno": { genre: "Techno" }, "Hardcore": { q: ["uptempo hardcore", "gabber", "frenchcore", "happy hardcore", "rawstyle"], bpm: [150, 190] }, "Trance": { genre: "Trance" }, "Drum & bass": { genre: "Drum & Bass", bpm: [160, 182] }, "Dubstep": { genre: "Dubstep" }, "House": { genre: "House" }, "Future bass": { genre: "Future Bass" }, "Rap": { genre: "Hip-Hop/Rap" }, "Pop": { genre: "Pop" }, "Lo-fi": { genre: "Lo-Fi" }, "Ambient": { genre: "Ambient" }, "Rock": { genre: "Rock" }, "Jazz": { genre: "Jazz" } };
export const DEPART = ["Électro", "Hardstyle", "Hard techno"], mesStyles = () => lire("styles", null); const ELECTRO = /electr|techno|hard|house|trance|bass|dubstep|jungle|rave|trap/i;
const libre = (t) => t && !t.is_ai_generated && t.is_streamable !== false && !t.is_delete && !t.is_unlisted && !t.is_stream_gated && t.access?.stream !== false && t.duration >= 40 && t.duration <= 420, ident = (i) => "au" + i;
export const flux = (i) => `${A}/tracks/${encodeURIComponent(i)}/stream?${APP}`; const vus = new Map();
const PAR = 40; export async function chercher(q, style, page = 0) {
    const s = STYLES[style], mots = q || s?.q?.[page % s.q.length], saut = PAR * (s?.q && !q ? Math.floor(page / s.q.length) : page);
    const L = await demander(mots ? `/tracks/search?query=${encodeURIComponent(mots)}&limit=${PAR}&offset=${saut}` : `/tracks/trending?time=${page < 2 ? "month" : "allTime"}&limit=${PAR}&offset=${page < 2 ? saut : saut - 2 * PAR}${s ? "&genre=" + encodeURIComponent(s.genre) : ""}`);
    return L.filter((t) => libre(t) && (q || !s?.q || ELECTRO.test(t.genre || ""))).map((t) => { vus.set(t.id, t); return { id: t.id, titre: t.title, artiste: t.user?.name || t.user?.handle || "Artiste", duree: t.duration, ici: trouver(ident(t.id)) ? ident(t.id) : null }; });
}
export async function ajouter(i, style) {
    const id = ident(i); if (trouver(id)) return id; const t = vus.get(i) || await demander("/tracks/" + i); if (!libre(t)) throw new Error("Ce morceau n'est pas en écoute libre."); let r; try { r = await fetch(flux(i)); } catch { throw new Error("Le son n'arrive pas depuis Audius."); } if (!r.ok) throw new Error("Le son n'arrive pas depuis Audius.");
    const b = await decoder(await r.arrayBuffer()), { mesures, ...a } = await analyser([b.getChannelData(0), b.getChannelData(Math.min(1, b.numberOfChannels - 1))], b.sampleRate, undefined, STYLES[style]?.bpm || Object.values(STYLES).find((s) => s.genre === t.genre)?.bpm); void mesures; const u = t.user || {}, g = { id: "au-" + u.id, nom: (u.name || u.handle || "Artiste").slice(0, 40), mot: "Sur Audius : audius.co/" + (u.handle || ""), ville: u.location || "" }, G = lire("artistesAudius", {}); G[g.id] = g; ecrire("artistesAudius", G); ajouterGens([g]);
    await publier({ ...a, clarte: a.presences.clarte, id, auteur: g.id, titre: t.title.slice(0, 80), desc: "", genre: t.genre || "", style, date: Date.now(), source: "fichier", url: flux(i), externe: { id: i, artiste: g.nom, titre: t.title, lien: "https://audius.co" + (t.permalink || ""), source: "Audius" }, echos: [], gardees: [] }); return id;
}
// Le courant se remplit seul, un morceau après l'autre pour ménager le téléphone : vingt-quatre au départ, puis six nouveaux à chaque visite.
export const remplissage = { fait: 0, total: 0, err: "" }; let cours = 0; const VISE = 24, MAXI = 60;
const touche = (m) => lire("gardees", {})[m.id]?.length || lire("echos", {})[m.id]?.length || enfants(m.id).length || m.choisi, enRuban = (id) => memoire.ruban?.some((e) => e.id === id);
async function alleger() { const S = mesStyles() || [], L = morceaux({ racines: true }).filter((m) => m.externe).sort((a, b) => b.date - a.date); let n = 0; for (const m of L) { const reste = touche(m) || (S.includes(m.style) && n < MAXI); if (reste) n++; else if (!enRuban(m.id)) await retirer(m.id); } }
export function choisirStyles(l) { ecrire("styles", l); memoire.refaire = true; prevenir(); return remplir(); }
let dernier = () => { };
export async function remplir(dire = dernier) {
    dernier = dire; const S = mesStyles(); if (!compteLocal() || !S?.length) return; const tour = ++cours, encore = () => tour === cours; await alleger().catch(() => { });
    const bons = () => morceaux({ racines: true }).filter((m) => m.externe && S.includes(m.style)).length, deja = bons(), but = Math.max(VISE, deja + 6), P = lire("pagesAudius", {}), files = new Map(S.map((s) => [s, []])), vides = {}; Object.assign(remplissage, { fait: deja, total: but, err: "" }); dire();
    for (let k = 0, rates = 0; encore() && remplissage.fait < but && rates < 12 && k < 400; k++) {
        const s = S[k % S.length], f = files.get(s); if (vides[s] > 3) { if (S.every((x) => vides[x] > 3)) break; continue; }
        try {
            if (!f.length) { f.push(...(await chercher("", s, P[s] || 0)).filter((t) => !t.ici && t.duree <= 330)); P[s] = ((P[s] || 0) + 1) % 12; ecrire("pagesAudius", P); if (!f.length) { vides[s] = (vides[s] || 0) + 1; continue; } }
            const m = f.shift(); if (!encore() || trouver(ident(m.id))) continue; await ajouter(m.id, s); vides[s] = 0; if (!encore()) return; remplissage.fait = bons(); remplissage.err = ""; dire(); if (!courant.joue && (memoire.refaire || k < 6)) dispatchEvent(new Event("sica-langue"));
        } catch (e) { rates++; remplissage.err = e.message; }
    }
    if (encore()) { remplissage.total = 0; dire(); }
}
export const retrouver = () => ajouterGens(Object.values(lire("artistesAudius", {})));
