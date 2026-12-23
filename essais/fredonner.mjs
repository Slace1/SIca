// Justesse de la recherche en fredonnant : on tire un passage au hasard, on le chante faux et décalé, SICA cherche.
import { esquisse, PARTITIONS } from "../src/son/esquisses.js"; import { suivre, trameVoix, retrouver, parlante } from "../src/son/melodie.js"; import { alea, fredonne } from "./voix.mjs";
const N = +(process.argv[2] || 100), h = alea(2027), bib = Object.keys(PARTITIONS).filter((k) => PARTITIONS[k].mel).map((id) => ({ id, notes: esquisse(id).melodie })); let un = 0, trois = 0, sec = 0, ms = 0; const rates = [], nets = [], protr = [];
for (let i = 0; i < N; i++) {
    const b = bib[Math.floor(h() * bib.length)], dur = 6 + h() * 4; let k = Math.floor(h() * b.notes.length * .6), s = []; for (let j = k; j < b.notes.length && b.notes[j][0] + b.notes[j][1] - b.notes[k][0] < dur; j++) s.push(b.notes[j]); if (s.length < 5) { i--; continue; }
    const v = .85 + h() * .3, tr = Math.round((h() - .5) * 14) - 12 * (h() > .5), x = fredonne(s, 44100, { vitesse: v, transpose: tr, h, bruit: .004 + h() * .02 }), t = performance.now(), c = await suivre(x, 44100), r = await retrouver(c, bib); ms += performance.now() - t;
    const rg = r.findIndex((z) => z.id === b.id); un += rg === 0; trois += rg >= 0 && rg < 3; if (rg === 0) { nets.push(r[0].ecart); protr.push(r[0].net); } else rates.push(`${b.id}(${s.length} notes)→${r[0]?.id} rang ${rg + 1}`);
}
// airs inventés, absents de la bibliothèque : SICA doit douter
let faux = 0; const F = []; for (let i = 0; i < 30; i++) { const s = []; let t = 0, m = 60 + Math.floor(h() * 12); for (let j = 0; j < 12; j++) { m += Math.round((h() - .5) * 9); const d = .2 + h() * .5; s.push([t, d, m]); t += d; } const r = await retrouver(await suivre(fredonne(s, 44100, { h }), 44100), bib); F.push(r[0].ecart); if (r[0].proche > .7) faux++; }
const q = (t, p) => [...t].sort((a, b) => a - b)[Math.floor(t.length * p)]?.toFixed(2);
console.log(`${N} fredonnements : trouvé en premier ${un} (${(un / N * 100).toFixed(0)} %), dans les trois premiers ${trois} (${(trois / N * 100).toFixed(0)} %), ${Math.round(ms / N)} ms par recherche`); console.log("écart des bons :", q(nets, .5), "médian,", q(nets, .9), "au pire 10 % | airs inconnus :", q(F, .1), "au mieux 10 %,", q(F, .5), "médian ; pris à tort pour sûrs", faux, "/ 30"); console.log("ratés :", rates.slice(0, 8).join(" ; "));
