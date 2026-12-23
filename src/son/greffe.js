// Une greffe : une couche posée à la seconde exacte d'un morceau. Le résultat est un nouveau morceau, avec la même
// ligne de temps que son parent : on peut donc passer d'une branche à l'autre sans perdre la seconde.
import { note, frappe, salle, poser, vide } from "./synthese.js"; import { gamme } from "./analyse.js"; import { souffle } from "./fft.js";
export const ROLES = ["voix", "mélodie", "accords", "basse", "batterie", "suite", "texture"];
// partition en degrés → notes [début (s), durée, hauteur MIDI, force, instrument], début compté depuis la greffe
export function lireDegres(txt, cle, pas, base = 72) { const ton = (cle.tonique + 5) % 12 - 5, G = gamme(cle), r = []; let u = 0; for (const j of txt.split(/[\s|]+/).filter(Boolean)) { const [a, l] = j.split("."), i = +a.replace("v", "") - 1; if (a !== "-") r.push([u * pas, +l * pas * .95, base + ton + G[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7) - (a[0] === "v" ? 12 : 0), .8]); u += +l; } return { notes: r, long: u * pas }; }
// son d'une couche faite de notes : sec + un peu de salle
export async function jouerNotes(notes, inst, sr, reverbe = .35) {
    let fin = 0; for (const [t, d] of notes) fin = Math.max(fin, t + d); const n = Math.ceil((fin + 2.2) * sr), S = vide(n), cache = new Map(); let i = 0;
    for (const [t, d, m, v = .8, ins = inst] of notes) { const perc = typeof m !== "number", q = Math.round(v * 12) / 12 || .1, dd = Math.round(d * 50) / 50 || .05, k = perc ? ins : `${ins}/${m}/${dd}/${q}`; let s = cache.get(k); if (!s) cache.set(k, s = perc ? frappe(ins, sr) : note(ins, m, dd, q, sr)); poser(S, s, Math.round(t * sr), perc ? v : v / q); if (++i % 24 === 0) await souffle(); }
    if (reverbe) { const R = salle(S[0], S[1], sr, 1.9, .45); for (let c = 0; c < 2; c++) for (let j = 0; j < n; j++) S[c][j] += R[c][j] * reverbe; } return S;
}
const efficace = (x, a = 0, b = x.length) => { let s = 0, n = 0; for (let i = Math.max(0, a); i < Math.min(b, x.length); i += 3) { s += x[i] * x[i]; n++; } return Math.sqrt(s / (n || 1)); };
// mélange une couche sur un morceau. Le volume est réglé tout seul sur celui du morceau, puis par `gain`.
export async function melanger(parent, couche, son, sr) {
    const o = Math.round(couche.debut * sr), n = Math.max(couche.efface ? 0 : parent[0].length, o + son[0].length, couche.efface ? o + sr : 0), S = vide(Math.min(n, sr * 600)), L = S[0].length; await souffle();
    const cible = Math.max(.05, efficace(parent[0], o - sr, o + son[0].length)), nets = efficace(son[0]) || 1e-3, g = (couche.gain ?? 1) * Math.min(6, cible / nets) * (couche.role === "batterie" || couche.role === "suite" ? 1 : .72), f = Math.round(sr * .06), creux = couche.efface ? 0 : .86;
    for (let c = 0; c < 2; c++) { const p = parent[c] || parent[0], s = son[c] || son[0], y = S[c]; for (let i = 0; i < L; i++) { let k = 1; if (couche.efface && i > o - f) k = Math.max(0, (o - i) / f); else if (i >= o && i < o + s.length) k = 1 - (1 - creux) * Math.min(1, (i - o) / f, (o + s.length - i) / f); y[i] = (p[i] || 0) * k; const j = i - o; if (j >= 0 && j < s.length) y[i] += s[j] * g; const a = Math.abs(y[i]); if (a > .82) y[i] = Math.sign(y[i]) * (.82 + .18 * Math.tanh((a - .82) / .18)); } await souffle(); }
    return S;
}
// Rythme d'accompagnement d'une « suite » de démonstration : de quoi tenir debout tout seul
export function accompagner(notes, long, B, accords, cle) { const r = [...notes], pas = B / 16; for (let t = 0, m = 0; t < long - .01; t += B, m++) { const [f, mi] = accords[m % accords.length], b = 36 + ((f + 3) % 12) - 3; for (const i of [0, 10]) r.push([t + i * pas, .3, "k", 1, "kick"]); r.push([t + 8 * pas, .3, "c", .9, "clap"]); for (let i = 0; i < 16; i += 2) r.push([t + i * pas, .1, "h", .55, "char"]); r.push([t, B * .56, b, .85, "sub"], [t + 10 * pas, B * .34, b, .8, "sub"]); for (const h of [0, mi ? 3 : 4, 7, 12]) r.push([t, B * .95, 60 + ((f + 5) % 12) - 5 + h, .42, "nappe"]); } return r; }
