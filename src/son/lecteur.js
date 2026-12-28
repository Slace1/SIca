// Le moteur d'écoute. Il ne coupe jamais : quand on change de morceau, il attend un temps fort, cale le nouveau
// morceau sur le tempo de l'ancien, échange les basses au milieu du passage, puis rend doucement sa vitesse au nouveau.
import { esquisse } from "./esquisses.js"; import { etirer } from "./etirer.js"; import { jouerNotes, melanger } from "./greffe.js"; import { trouver } from "../donnees/catalogue.js"; import { prendre } from "../donnees/stockage.js"; import { ecartCles } from "./analyse.js";
let ac, entree, filtre, sortie, an, buf, compresse; export const volumeGeneral = () => sortie;
export function contexte() {
    if (ac) return ac; ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: "interactive" }); entree = ac.createGain(); filtre = ac.createBiquadFilter(); filtre.type = "lowpass"; filtre.frequency.value = 20000; filtre.Q.value = .4; sortie = ac.createGain(); an = ac.createAnalyser(); an.fftSize = 512; an.smoothingTimeConstant = .6; buf = new Uint8Array(256);
    compresse = ac.createDynamicsCompressor(); compresse.threshold.value = -5; compresse.ratio.value = 8; compresse.attack.value = .004; compresse.release.value = .14; entree.connect(filtre).connect(sortie); sortie.connect(compresse).connect(an).connect(ac.destination); return ac;
}
export const reveil = () => { contexte(); return ac.state === "running" ? Promise.resolve() : ac.resume(); };
export const maintenant = () => (ac ? ac.currentTime : 0);
// l'heure de ce qui sort des enceintes en ce moment ; getOutputTimestamp est plus fin que currentTime, qui avance par paliers
export const entendu = () => { if (!ac) return 0; const l = ac.currentTime - (ac.outputLatency || ac.baseLatency || 0); try { const h = ac.getOutputTimestamp(), v = h.contextTime + (performance.now() - h.performanceTime) / 1000; if (h.contextTime > 0 && ac.state === "running" && Math.abs(v - l) < .12) return v; } catch { /* ancien navigateur */ } return l; };
export const niveaux = () => { if (!an) return null; an.getByteFrequencyData(buf); return buf; };
export const bus = () => { contexte(); return sortie; };

/* ---------- fabriquer ou retrouver le son d'un morceau ---------- */
const son = new Map(), cours = new Map(), CAP = 5;
const versBuffer = (c, sr) => { contexte(); const b = ac.createBuffer(2, c[0].length, sr); b.copyToChannel(c[0], 0); b.copyToChannel(c[1] || c[0], 1); return b; };
export async function decoder(ab) { contexte(); const b = await ac.decodeAudioData(ab); return b; }
async function fabriquer(m, dire) {
    if (m.source === "partition") return versBuffer(await esquisse(m.de || m.id).rendre(ac.sampleRate, { parties: m.parties, dire }), ac.sampleRate);
    if (m.source === "greffe") { const p = await obtenir(m.parent), s = await sonCouche(m.couche); const c = await melanger([p.getChannelData(0), p.getChannelData(1)], m.couche, s, ac.sampleRate); return versBuffer(c, ac.sampleRate); }
    const f = m.cleSon ? await prendre("sons", m.cleSon) : null; if (f) return deux(await decoder(await f.arrayBuffer()));
    if (m.url) { const r = await fetch(m.url); if (!r.ok) throw new Error("son introuvable"); return deux(await decoder(await r.arrayBuffer())); } throw new Error("son introuvable");
}
const deux = (b) => { if (b.numberOfChannels > 1) return b; return versBuffer([b.getChannelData(0)], b.sampleRate); };
export async function sonCouche(c) { contexte(); if (c.canaux) return c.canaux; if (c.notes?.length) return jouerNotes(c.notes, c.inst, ac.sampleRate); const f = c.cleSon ? await prendre("sons", c.cleSon) : null, ab = f ? await f.arrayBuffer() : c.url ? await (await fetch(c.url)).arrayBuffer() : null; if (!ab) throw new Error("couche introuvable"); const b = await decoder(ab); return [b.getChannelData(0), b.getChannelData(Math.min(1, b.numberOfChannels - 1))]; }
export function obtenir(id, dire) {
    contexte(); if (son.has(id)) { const b = son.get(id); son.delete(id); son.set(id, b); return Promise.resolve(b); } if (cours.has(id)) return cours.get(id);
    const m = trouver(id); if (!m) return Promise.reject(new Error("morceau inconnu"));
    const p = fabriquer(m, dire).then((b) => { son.set(id, b); cours.delete(id); while (son.size > CAP) son.delete(son.keys().next().value); return b; }, (e) => { cours.delete(id); throw e; }); cours.set(id, p); return p;
}
export const pret = (id) => son.has(id); export const oublierSon = (id) => son.delete(id);

/* ---------- une voix : un morceau en train de jouer, avec ses filtres et sa carte du temps ---------- */
const COURBE_IN = Float32Array.from({ length: 33 }, (_, i) => Math.sin(i / 32 * Math.PI / 2)), COURBE_OUT = Float32Array.from({ length: 33 }, (_, i) => Math.cos(i / 32 * Math.PI / 2));
// Interrompre un fondu là où il en est, sans saut ni chevauchement
const couper = (p, q) => { if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(q); else { const v = p.value; p.cancelScheduledValues(0); p.setValueAtTime(v, q); } };
class Voix {
    constructor(m, b) { this.m = m; this.b = b; this.id = m.id; this.src = []; this.seg = []; this.gain = ac.createGain(); this.grave = ac.createBiquadFilter(); this.grave.type = "lowshelf"; this.grave.frequency.value = 210; this.haut = ac.createBiquadFilter(); this.haut.type = "highpass"; this.haut.frequency.value = 10; this.haut.Q.value = .5; this.bas = ac.createBiquadFilter(); this.bas.type = "lowpass"; this.bas.frequency.value = 20000; this.bas.Q.value = .5; this.grave.connect(this.haut).connect(this.bas).connect(this.gain).connect(entree); this.gain.gain.value = 0; }
    tirer(b, quand, de, fond = 0, d) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.connect(g).connect(this.grave); if (fond) { g.gain.setValueAtTime(0, quand); g.gain.linearRampToValueAtTime(1, quand + fond); } s.start(quand, Math.max(0, de), d); this.src.push([s, g]); return g; }
    // lecture normale à partir de la position `de`
    lire(quand, de) { this.tirer(this.b, quand, de); this.seg = [{ t: quand, f: (x) => de + x }]; this.finNaturelle = quand + this.b.duration - de; }
    // lecture étirée : vitesse r0 pendant `d1` secondes, retour progressif à 1 pendant `d2`, puis lecture normale
    lireEtire(quand, de, r0, d1, d2) {
        const D = d1 + d2, fin1 = r0(d1), dispo = this.b.duration - de - 1; if (D * Math.max(r0(0), 1) > dispo) return this.lire(quand, de); const c = [this.b.getChannelData(0), this.b.getChannelData(1)], e = etirer(c, this.b.sampleRate, { debut: de, duree: D + .06, vitesse: (t) => (t < d1 ? r0(t) : t < D ? fin1 + (1 - fin1) * (t - d1) / d2 : 1) });
        const x = ac.createBuffer(2, e.canaux[0].length, this.b.sampleRate); x.copyToChannel(e.canaux[0], 0); x.copyToChannel(e.canaux[1], 1); const g = this.tirer(x, quand, 0), suite = e.ou(D), q = quand + D; g.gain.setValueAtTime(1, q); g.gain.linearRampToValueAtTime(0, q + .03); this.tirer(this.b, q, suite, .03);
        this.seg = [{ t: quand, f: (x) => e.ou(x) }, { t: q, f: (x) => suite + x }]; this.finNaturelle = q + this.b.duration - suite; this.r0 = r0(0); this.jusque = q;
    }
    // vitesse de lecture à une heure donnée (1 en lecture normale), lissée
    vitesse(t) { return !this.jusque || t > this.jusque ? 1 : (this.position(t + .3) - this.position(t - .3)) / .6; }
    position(t = ac.currentTime) { let s = this.seg[0]; if (!s) return 0; for (const x of this.seg) if (t >= x.t) s = x; return t < s.t ? s.f(0) + (t - s.t) * (this.r0 || 1) : s.f(t - s.t); }
    // inverse : à quelle heure du contexte entendra-t-on la position p ?
    heure(p) { for (let i = this.seg.length - 1; i >= 0; i--) { const s = this.seg[i], a = s.f(0); if (p >= a || !i) { let lo = 0, hi = this.b.duration * 2; for (let k = 0; k < 40; k++) { const mi = (lo + hi) / 2; if (s.f(mi) < p) lo = mi; else hi = mi; } return s.t + hi; } } }
    volume(v, d = .04, t = ac.currentTime) { this.gain.gain.cancelScheduledValues(t); this.gain.gain.setTargetAtTime(v, t, d / 3); }
    taire(quand, d = .05) { const q = Math.max(quand, ac.currentTime); couper(this.gain.gain, q); this.gain.gain.setTargetAtTime(0, q, d / 3); this.finir(quand + d * 2.5); }
    finir(t) { if (this.fini) return; this.fini = true; for (const [s] of this.src) { try { s.stop(Math.max(ac.currentTime, t)); } catch { /* déjà arrêtée */ } } setTimeout(() => { this.gain.disconnect(); this.grave.disconnect(); }, Math.max(0, t - ac.currentTime) * 1000 + 300); }
}
const T = (m) => 60 / m.bpm, regulier = (m) => (m.surTempo ?? 1) > .3;
// Rapport de vitesse pour caler b sur a (en comptant double ou moitié) ; null si l'écart est trop grand pour rester naturel
export function accord(bpmA, bpmB) { let m = null; for (const k of [1, 2, .5]) { const r = bpmA / (bpmB * k); if (!m || Math.abs(Math.log2(r)) < Math.abs(Math.log2(m.r))) m = { r, k }; } return Math.abs(Math.log2(m.r)) < Math.log2(1.14) ? m : null; }

/* ---------- le courant sonore ---------- */
export const courant = {
    v: null, w: null, melange: null, joue: false, surFin: null, jeton: 0,
    etat() { const t = entendu(); if (!this.v) return null; return { id: this.v.id, pos: this.v.position(t), joue: this.joue, melange: this.melange && t < this.melange.t1 ? { de: this.melange.de.id, posDe: this.melange.de.position(t), k: Math.max(0, Math.min(1, (t - this.melange.t0) / (this.melange.t1 - this.melange.t0))), cale: this.melange.cale } : null }; },
    async lancer(id, pos = 0, { fondu = .08 } = {}) { const j = ++this.jeton; await reveil(); const b = await obtenir(id); if (j !== this.jeton) return false; this.arreter(.05, true); const m = trouver(id), v = new Voix(m, b); v.lire(ac.currentTime + .04, Math.min(pos, b.duration - .2)); v.gain.gain.setValueAtTime(0, ac.currentTime); v.gain.gain.linearRampToValueAtTime(1, ac.currentTime + .04 + fondu); this.v = v; this.joue = true; this.veiller(); return true; },
    arreter(d = .08, garder) { if (!garder) this.jeton++; const t = ac?.currentTime || 0; this.v?.taire(t, d); this.melange?.de?.taire(t, d); if (this.v) this.derniere = { id: this.v.id, pos: this.v.position() }; this.v = null; this.melange = null; this.joue = false; },
    // prochain temps (ou prochaine moitié de mesure, prochaine mesure…) du morceau en cours, au moins `marge` s plus tard
    temps(multiple = 1, marge = .06) { const v = this.v, m = v.m, p = v.position(ac.currentTime + marge), t = T(m) * multiple, n = Math.ceil((p - (m.un || 0)) / t - 1e-6), cible = (m.un || 0) + n * t; return { quand: v.heure(cible), pos: cible, n }; },
    // aller ailleurs dans le même morceau sans casser le rythme : le saut se fait sur le prochain temps
    sauter(pos, fin = false) { const v = this.v; if (!v) return; const m = v.m, max = v.b.duration - .3; pos = Math.max(0, Math.min(max, pos)); let quand = ac.currentTime + .03, p = pos; if (regulier(m) && !fin) { const t = this.temps(1); if (t.quand - ac.currentTime < 1.2) { quand = t.quand; const k = Math.round((pos - (m.un || 0)) / T(m)); p = Math.max(0, (m.un || 0) + k * T(m)); if (p > max) p -= T(m); } } const w = new Voix(m, v.b); w.lire(quand, p); w.gain.gain.setValueAtTime(0, quand); w.gain.gain.linearRampToValueAtTime(1, quand + .012); v.gain.gain.cancelScheduledValues(quand); v.gain.gain.setValueAtTime(1, quand); v.gain.gain.linearRampToValueAtTime(0, quand + .02); v.finir(quand + .05); this.v = w; return { quand, pos: p }; },
    // recalage précis (veillée) : la position donnée est celle que l'on doit entendre à l'instant
    exact(posEntendue) { const v = this.v; if (!v) return; const q = ac.currentTime + .04, p = Math.max(0, posEntendue + q - entendu()); if (p > v.b.duration - .3) return; const w = new Voix(v.m, v.b); w.lire(q, p); w.gain.gain.setValueAtTime(0, q); w.gain.gain.linearRampToValueAtTime(1, q + .03); v.gain.gain.cancelScheduledValues(q); v.gain.gain.setValueAtTime(1, q); v.gain.gain.linearRampToValueAtTime(0, q + .03); v.finir(q + .06); this.v = w; },
    // changer de branche dans l'arbre d'un morceau : même seconde, autre version
    async branche(id) { const j = ++this.jeton, b = await obtenir(id); if (j !== this.jeton) return false; if (!this.v) return this.lancer(id, this.derniere?.pos || 0); const v = this.v, q = ac.currentTime + .04, p = v.position(q), w = new Voix(trouver(id), b); w.lire(q, Math.min(p, b.duration - .2)); w.gain.gain.setValueCurveAtTime(COURBE_IN, q, .12); v.gain.gain.cancelScheduledValues(q); v.gain.gain.setValueCurveAtTime(COURBE_OUT, q, .12); v.finir(q + .2); this.v = w; this.joue = true; return true; },
    // passer au morceau suivant, comme un DJ. geste : l'auditeur a fait défiler ; sinon c'est la fin du morceau qui approche.
    async enchainer(id, { pos = null, geste = true } = {}) {
        const j = ++this.jeton; await reveil(); if (!this.v) return this.lancer(id, pos || 0); const b = await obtenir(id); if (j !== this.jeton) return false; if (!this.v) return this.lancer(id, pos || 0);
        if (this.melange) { this.melange.de.taire(ac.currentTime, .12); couper(this.v.gain.gain, ac.currentTime); this.v.gain.gain.setTargetAtTime(1, ac.currentTime, .05); this.v.grave.gain.cancelScheduledValues(ac.currentTime); this.v.grave.gain.setTargetAtTime(0, ac.currentTime, .05); this.melange = null; }
        const v = this.v, A = v.m, B = trouver(id), w = new Voix(B, b), r = regulier(A) && regulier(B) ? accord(A.bpm, B.bpm) : null, dB = B.un || 0; let de = pos == null ? dB : pos;
        if (r && b.duration > 8) {
            const TA = T(A), n = geste ? 8 : 16, { quand } = this.temps(geste ? 2 : 4, .22), mes = 4 * T(B); de = Math.max(0, dB + Math.round((de - dB) / mes) * mes); const reste = Math.max(4, Math.min(n, Math.floor((v.b.duration - v.position(quand)) / TA))), D = reste * TA, mi = quand + Math.ceil(reste / 2) * TA, fin = quand + D;
            const stable = !v.jusque || quand > v.jusque, calme = stable && Math.abs(r.r - 1) < .002; if (calme) w.lire(quand, de); else w.lireEtire(quand, de, stable ? () => r.r : (t) => r.r * Math.min(1.2, Math.max(.8, v.vitesse(quand + t))), D, Math.max(4, reste) * TA);
            // entrée du nouveau sans ses basses, échange au milieu, sortie de l'ancien par le haut
            const heurt = ecartCles(A.cle, B.cle) > 2, g = w.gain.gain; g.setValueAtTime(0, quand); g.linearRampToValueAtTime(heurt ? .5 : .82, mi); g.linearRampToValueAtTime(1, mi + TA); w.grave.gain.setValueAtTime(-28, ac.currentTime); w.grave.gain.setValueAtTime(-28, mi - .02); w.grave.gain.linearRampToValueAtTime(0, mi + TA * .5); if (heurt) { w.haut.frequency.setValueAtTime(900, ac.currentTime); w.haut.frequency.setValueAtTime(900, mi - TA); w.haut.frequency.exponentialRampToValueAtTime(12, mi + TA * .5); }
            v.gain.gain.cancelScheduledValues(quand); v.gain.gain.setValueAtTime(1, mi); v.gain.gain.linearRampToValueAtTime(0, fin); v.grave.gain.setValueAtTime(0, mi - .02); v.grave.gain.linearRampToValueAtTime(-30, mi + TA * .5); v.haut.frequency.setValueAtTime(12, mi); v.haut.frequency.exponentialRampToValueAtTime(heurt ? 1800 : 700, fin); v.finir(fin + .1); this.melange = { de: v, vers: w, t0: quand, mi, t1: fin, cale: true, r: r.r };
        } else { // tempos trop éloignés, ou musique sans pulsation : l'un s'éloigne, l'autre arrive
            const q = regulier(A) ? this.temps(1, .1).quand : ac.currentTime + .08, d = geste ? 1.6 : 4; w.lire(q, de); w.gain.gain.setValueCurveAtTime(COURBE_IN, q, d * .8); v.bas.frequency.setValueAtTime(12000, q); v.bas.frequency.exponentialRampToValueAtTime(320, q + d); v.gain.gain.cancelScheduledValues(q); v.gain.gain.setValueCurveAtTime(COURBE_OUT, q, d); v.finir(q + d + .1); this.melange = { de: v, vers: w, t0: q, mi: q + d / 2, t1: q + d, cale: false, r: 1 };
        }
        this.v = w; this.joue = true; this.veiller(); return true;
    },
    // la fin approche : on demande le morceau suivant assez tôt pour préparer le passage
    veiller() { clearInterval(this.veille); this.demande = null; this.veille = setInterval(() => { const v = this.v; if (!v || !this.joue) return; const reste = v.b.duration - v.position(), d = regulier(v.m) ? 16 * T(v.m) + 2.2 : 6; if (reste < d && this.demande !== v) { this.demande = v; this.surFin?.(v.id); } if (reste < .05 && this.demande === v && !this.melange) { this.arreter(.02); } }, 120); },
    timbre(k, d = .08) { if (!ac) return; filtre.frequency.setTargetAtTime(350 * 2 ** (k * 5.85), ac.currentTime, d); },
    volume(v, d = .1) { if (ac) entree.gain.setTargetAtTime(v, ac.currentTime, d); },
};

/* ---------- petites voix libres : le ciel, le disque, les aperçus ---------- */
export function extrait(b, { boucle = false, debut = 0, duree, volume = 0, fondu = .05 } = {}) {
    contexte(); const s = ac.createBufferSource(), g = ac.createGain(), f = ac.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 18000; s.buffer = b; s.loop = boucle; if (boucle) { s.loopStart = 0; s.loopEnd = b.duration; } g.gain.value = 0; g.gain.setTargetAtTime(volume, ac.currentTime, fondu); s.connect(f).connect(g).connect(sortie); const t0 = ac.currentTime + .02; boucle ? s.start(t0, debut % b.duration) : s.start(t0, debut, duree);
    return { volume: (v, d = .1) => g.gain.setTargetAtTime(v, ac.currentTime, d), timbre: (k, d = .1) => f.frequency.setTargetAtTime(420 * 2 ** (k * 5.4), ac.currentTime, d), position: () => (debut + ac.currentTime - t0) % b.duration, couper: (d = .1) => { g.gain.setTargetAtTime(0, ac.currentTime, d / 3); setTimeout(() => { try { s.stop(); } catch { /* finie */ } g.disconnect(); }, d * 1000 + 200); }, source: s };
}
const boucles = new Map();
// une boucle de quatre à huit mesures, représentative du morceau : légère, faite pour le ciel
export function boucleDe(id) { if (boucles.has(id)) return boucles.get(id); const p = (async () => { contexte(); const m = trouver(id), B = 240 / m.bpm, n = m.duree / B > 12 ? 4 : 2; if (m.source === "partition") { const e = esquisse(m.de || m.id), a = Math.min(e.mes - n, Math.max(0, Math.round(m.fort / B))); return versBuffer(await e.rendre(22050, { debut: a, mesures: n, parties: m.parties }), 22050); } const b = await obtenir(id), a = Math.floor(Math.max(0, m.fort) * b.sampleRate), l = Math.min(b.length - a, Math.floor(n * B * b.sampleRate)); return versBuffer([b.getChannelData(0).slice(a, a + l), b.getChannelData(1).slice(a, a + l)], b.sampleRate); })(); boucles.set(id, p); p.catch(() => boucles.delete(id)); return p; }
export const enBuffer = versBuffer;
export function tinter(m, v = .12) { contexte(); const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = 440 * 2 ** ((m - 69) / 12); g.gain.setValueAtTime(0, ac.currentTime); g.gain.linearRampToValueAtTime(v, ac.currentTime + .01); g.gain.setTargetAtTime(0, ac.currentTime + .02, .14); o.connect(g).connect(sortie); o.start(); o.stop(ac.currentTime + .9); }
