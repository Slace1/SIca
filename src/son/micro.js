// Le micro : enregistrement calé sur l'heure du morceau, correction de justesse, voix changée en instrument.
import { contexte } from "./lecteur.js"; import { suivre, enNotes } from "./melodie.js"; import { gamme } from "./analyse.js"; import { etirer } from "./etirer.js";
const CODE = `registerProcessor("sica-prise",class extends AudioWorkletProcessor{process(e){const x=e[0][0];if(x)this.port.postMessage([currentTime,x.slice(0)]);return true}})`;
export class Prise {
    async ouvrir() {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error("absent"); const ac = contexte(); await ac.resume();
        this.flux = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); this.src = ac.createMediaStreamSource(this.flux); this.blocs = []; this.niveau = 0; this.muet = ac.createGain(); this.muet.gain.value = 0; this.muet.connect(ac.destination);
        const recevoir = (t, x) => { let s = 0; for (let i = 0; i < x.length; i++) s += x[i] * x[i]; this.niveau = Math.max(Math.sqrt(s / x.length), this.niveau * .93); this.crete = Math.max(this.crete || 0, this.niveau); if (this.actif) this.blocs.push([t, x]); this.surBloc?.(x); };
        try { const u = URL.createObjectURL(new Blob([CODE], { type: "text/javascript" })); await ac.audioWorklet.addModule(u); this.n = new AudioWorkletNode(ac, "sica-prise", { numberOfOutputs: 1 }); this.n.port.onmessage = (e) => recevoir(...e.data); }
        catch { this.n = ac.createScriptProcessor(2048, 1, 1); this.n.onaudioprocess = (e) => recevoir(ac.currentTime, e.inputBuffer.getChannelData(0).slice(0)); }
        this.src.connect(this.n); this.n.connect(this.muet); return this;
    }
    demarrer() { this.blocs = []; this.actif = true; this.crete = 0; }
    // renvoie { son, t0 } : t0 = heure du contexte où le premier échantillon a été chanté (délai d'entrée et de sortie retirés)
    arreter() { this.actif = false; const ac = contexte(), n = this.blocs.reduce((s, b) => s + b[1].length, 0), x = new Float32Array(n); let o = 0; for (const [, b] of this.blocs) { x.set(b, o); o += b.length; } const l = (ac.outputLatency || .02) + (ac.baseLatency || .01) + (this.flux?.getAudioTracks()[0]?.getSettings?.().latency || .01); return { son: x, sr: ac.sampleRate, t0: (this.blocs[0]?.[0] ?? ac.currentTime) - l }; }
    fermer() { this.actif = false; this.flux?.getTracks().forEach((t) => t.stop()); try { this.src?.disconnect(); this.n?.disconnect(); this.muet?.disconnect(); } catch { /* déjà fermé */ } }
}
const dansGamme = (h, cle, G = gamme(cle)) => { let m = 99, r = h; for (let k = Math.floor(h) - 2; k <= Math.ceil(h) + 2; k++) if (G.includes((((k - cle.tonique) % 12) + 12) % 12) && Math.abs(k - h) < m) { m = Math.abs(k - h); r = k; } return r; };
// justesse : chaque note chantée glisse vers la note de la gamme la plus proche
export async function accorder(x, sr, cle, force = .85) {
    const c = await suivre(x, sr), n = c.h.length, corr = new Float32Array(n + 1); let e = 0; const notes = enNotes(c, { min: .06 }); const cible = new Float32Array(n).fill(NaN); for (const [t, d, h] of notes) { const q = dansGamme(h, cle); for (let i = Math.floor(t / c.pas); i < (t + d) / c.pas && i < n; i++) cible[i] = q - h; }
    for (let i = 0; i < n; i++) { const v = cible[i] === cible[i] ? cible[i] * force : 0; e += (v - e) * .35; corr[i] = e; }
    const r = etirer([x], sr, { duree: x.length / sr, demiTons: (s) => corr[Math.max(0, Math.min(n - 1, Math.round(s / c.pas)))] || 0 }); return { son: r.canaux[0], notes };
}
// la voix devient une partition : notes mises dans la gamme et sur la grille
export async function enPartition(x, sr, m, t0) { const c = await suivre(x, sr), p = 15 / m.bpm, r = []; for (const [t, d, h] of enNotes(c, { min: .08 })) { const a = Math.max(0, (m.un || 0) + Math.round((t0 + t - (m.un || 0)) / p) * p), l = Math.max(p * .9, Math.round(d / p) * p * .95); let i = Math.floor(t / c.pas), nv = 0; for (let j = i; j < i + d / c.pas; j++) nv = Math.max(nv, c.n[j] || 0); r.push([a, l, dansGamme(h, m.cle), Math.min(1, .45 + nv * 4)]); } const s = []; for (const q of r) { const v = s.at(-1); if (v && Math.abs(v[0] - q[0]) < .001) { if (q[1] > v[1]) s[s.length - 1] = q; } else { if (v && v[0] + v[1] > q[0]) v[1] = q[0] - v[0]; s.push(q); } } return s; }
// nettoyage simple d'une prise : on retire le grave inutile, puis une compression douce
export function nettoyer(x, sr) { const y = new Float32Array(x.length), a = Math.exp(-2 * Math.PI * 85 / sr); let p = 0, q = 0, e = 0; for (let i = 0; i < x.length; i++) { p = a * (p + x[i] - q); q = x[i]; const m = Math.abs(p); e = m > e ? m + (e - m) * .99 : m + (e - m) * .9998; y[i] = p * (e > .08 ? (.08 / e) ** .55 : 1); } return y; }
export function enveloppe(x, n = 120) { const r = [], k = Math.max(1, Math.floor(x.length / n)); let m = 1e-6; for (let i = 0; i < n; i++) { let s = 0; for (let j = 0; j < k; j += 3) s += (x[i * k + j] || 0) ** 2; r.push(Math.sqrt(s / (k / 3))); m = Math.max(m, r[i]); } return r.map((v) => +(v / m).toFixed(2)); }
export function enWav(c, sr) { const n = c[0].length, k = c.length, b = new ArrayBuffer(44 + n * k * 2), v = new DataView(b), t = (o, s) => [...s].forEach((q, i) => v.setUint8(o + i, q.charCodeAt(0))); t(0, "RIFF"); v.setUint32(4, 36 + n * k * 2, true); t(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, k, true); v.setUint32(24, sr, true); v.setUint32(28, sr * k * 2, true); v.setUint16(32, k * 2, true); v.setUint16(34, 16, true); t(36, "data"); v.setUint32(40, n * k * 2, true); let o = 44; for (let i = 0; i < n; i++) for (const x of c) { v.setInt16(o, Math.max(-1, Math.min(1, x[i])) * 32767, true); o += 2; } return new Blob([b], { type: "audio/wav" }); }
