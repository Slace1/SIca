// La veillée : écouter ensemble, à la même seconde. Sans serveur, elle relie les fenêtres ouvertes sur cet appareil ;
// avec un serveur, des personnes à distance. Celui qui fait défiler mène, les autres suivent.
import { useEffect, useState } from "react"; import { courant } from "../son/lecteur.js"; import { trouver, moi } from "./catalogue.js"; import { envoyer, ecouteurs, connecte, decalage, ouvrirWS } from "./reseau.js";
const MOTS = ["dune", "lune", "cuivre", "pluie", "velours", "phare", "ruche", "brume", "tuile", "galet", "menthe", "sirop", "foudre", "plume", "ocre", "canal"]; const ici = Math.random().toString(36).slice(2, 10), ab = new Set(), dire = () => ab.forEach((f) => f());
export const heure = () => Date.now() + (veillee.distant ? decalage : 0);
export const veillee = {
    salle: null, gens: [], mene: false, meneur: null, distant: false, api: null, ecart: null, manque: "", canal: null,
    brancher(a) { this.api = a; if (a) { a.surGeste = (t, s, f) => { if (t === "garde") this.geste("garde", s, f); }; a.surMain = () => this.prendre(); } },
    creer() { this.rejoindre(MOTS[Math.floor(Math.random() * 16)] + MOTS[Math.floor(Math.random() * 16)] + Math.floor(10 + Math.random() * 89)); this.mene = true; this.meneur = ici; dire(); return this.salle; },
    rejoindre(code) { this.quitter(); this.salle = code.toLowerCase().trim(); this.mene = false; this.distant = connecte(); if (this.distant) { ouvrirWS(); this.f = (m) => { if (m.t === "salle") this.recevoir(m.m, m.de); if (m.t === "ouvert" && this.salle) { envoyer({ t: "entrer", salle: this.salle }); this.dire_({ t: "bonjour", nom: moi().nom }); } }; ecouteurs.add(this.f); envoyer({ t: "entrer", salle: this.salle }); } else { this.canal = new BroadcastChannel("sica-" + this.salle); this.canal.onmessage = (e) => this.recevoir(e.data, e.data.de); } this.dire_({ t: "bonjour", nom: moi().nom }); this.boucle = setInterval(() => this.battre(), 500); addEventListener("pagehide", this.adieu = () => this.dire_({ t: "adieu" })); dire(); },
    quitter() { if (!this.salle) return; this.dire_({ t: "adieu" }); clearInterval(this.boucle); if (this.adieu) removeEventListener("pagehide", this.adieu); if (this.f) ecouteurs.delete(this.f); if (this.distant) envoyer({ t: "sortir", salle: this.salle }); const c = this.canal; setTimeout(() => c?.close(), 100); this.canal = null; this.f = null; this.salle = null; this.gens = []; this.mene = false; this.meneur = null; this.ecart = null; this.manque = ""; dire(); },
    dire_(m) { const x = { ...m, de: ici }; if (this.distant) envoyer({ t: "salle", salle: this.salle, m: x }); else this.canal?.postMessage(x); },
    prendre() { if (!this.salle || this.mene || this.suitEncours) return; this.mene = true; this.meneur = ici; this.dire_({ t: "mene", nom: moi().nom }); dire(); },
    geste(type, s, f, mot) { if (this.salle) this.dire_({ t: "geste", type, s, f, mot, nom: moi().nom }); },
    battre() { this.gens = this.gens.filter((g) => heure() - g.vu < 9000 || !g.vu); if (this.mene) { const e = courant.etat(); this.dire_({ t: "etat", id: e?.id || null, pos: e?.pos || 0, h: heure(), joue: !!e?.joue, nom: moi().nom }); } else this.dire_({ t: "la", nom: moi().nom }); },
    recevoir(m, de) {
        de = m.de || de; if (!de || de === ici) return; const g = this.gens.find((x) => x.id === de); if (m.t === "adieu") { this.gens = this.gens.filter((x) => x.id !== de); if (this.meneur === de) { const reste = [ici, ...this.gens.map((x) => x.id)].sort(); if (reste[0] === ici) { this.mene = true; this.meneur = ici; } } return dire(); }
        if (g) { g.vu = heure(); if (m.nom) g.nom = m.nom; } else { this.gens.push({ id: de, nom: m.nom || "…", vu: heure() }); dire(); } if (m.t === "bonjour") { this.dire_({ t: "la", nom: moi().nom }); if (this.mene) this.battre(); }
        if (m.t === "mene") { this.mene = false; this.meneur = de; dire(); } if (m.t === "geste") this.api?.distant(m.nom, m.f, m.mot); if (m.t === "etat") { if (this.mene && this.meneur === ici) { if (de < ici) return; if (m.id == null) return; if (de > ici) { this.mene = false; } } this.meneur = de; this.suivre(m); }
    },
    async suivre(m) {
        if (this.suitEncours) return; if (!m.joue) { if (courant.joue) { courant.arreter(.2); this.api?.rafraichir?.(); } return; } const cible = () => m.pos + (heure() - m.h) / 1000; if (!trouver(m.id)) { this.manque = m.id; return dire(); } this.manque = "";
        const e = courant.etat(); if (!e || !e.joue || e.id !== m.id) { this.suitEncours = true; try { if (this.api) await this.api.suivre(m.id, Math.max(0, cible())); else await courant.lancer(m.id, Math.max(0, cible())); } catch { /* prochain battement */ } this.suitEncours = false; this.mes = []; return dire(); }
        if (e.melange) { this.mes = []; return; } const d = e.pos - cible(); this.mes = [...(this.mes || []).slice(-2), d]; const md = [...this.mes].sort((a, b) => a - b)[this.mes.length >> 1]; this.ecart = Math.round(md * 1000); if (this.mes.length > 2 && Math.abs(md) > .025) { courant.exact(cible()); this.mes = []; } dire();
    },
};
export const useVeillee = () => { const [, f] = useState(0); useEffect(() => { const g = () => f((n) => n + 1); ab.add(g); return () => ab.delete(g); }, []); return veillee; };
