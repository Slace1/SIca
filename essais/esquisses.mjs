// Fabrique les morceaux de démonstration, les fait écouter par l'analyse et compare à la partition.
//   node essais/esquisses.mjs [--ecrire] [--wav=dossier] [--seuls=p1,p2]
import fs from "node:fs"; import { wav, RACINE } from "./audio.mjs"; import { esquisse, PARTITIONS, PARTIES } from "../src/son/esquisses.js"; import { analyser, nomCle, ecartCles } from "../src/son/analyse.js";
const arg = (n) => process.argv.find((a) => a.startsWith(`--${n}`))?.split("=")[1], ids = arg("seuls")?.split(",") || Object.keys(PARTITIONS), dossier = arg("wav"), res = {}; let accOk = 0, accN = 0, bonT = 0, bonC = 0, voisin = 0, rythmes = 0;
const o8 = (f) => Buffer.from(Uint8Array.from(f, (v) => Math.round(v * 255))).toString("base64"), db = (x) => { let s = 0; for (const v of x) s += v * v; return (10 * Math.log10(s / x.length + 1e-9)).toFixed(0); };
for (const id of ids) {
    const e = esquisse(id); let t = performance.now(); const c = await e.rendre(44100), tr = performance.now() - t; t = performance.now(); const a = await analyser(c, 44100), ta = performance.now() - t; let crete = 0; for (const v of c[0]) crete = Math.max(crete, Math.abs(v));
    const nv = []; for (const p of PARTIES) nv.push(p.slice(0, 3) + db((await e.rendre(22050, { debut: e.mes > 20 ? 12 : 4, mesures: 4, parties: [p] }))[0]));
    if (dossier) fs.writeFileSync(`${dossier}/${id}.wav`, wav(c, 44100));
    const okT = Math.abs(a.bpm - e.bpm) <= 1, okC = nomCle(e.cle) === nomCle(a.cle), ec = ecartCles(e.cle, a.cle), rythme = !["Ambient", "Piano"].includes(e.genre); if (rythme) { rythmes++; bonT += okT; } bonC += okC; voisin += ec <= 1;
    if (rythme && ec < 1) { const dec = Math.round(a.un / (240 / a.bpm)); a.accords.forEach(([f, mi], i) => { const v = e.accords[i + dec]; if (!v) return; accN++; const n = (r, m) => new Set([r, (r + (m ? 3 : 4)) % 12, (r + 7) % 12]), x = n(f, mi), y = n(...v); accOk += [...x].filter((z) => y.has(z)).length >= 2; }); }
    res[id] = { f: [o8(a.forme[0]), o8(a.forme[1])], e: +a.energie.toFixed(3), c: +a.presences.clarte.toFixed(3), fort: +a.fort.toFixed(2), niveau: +a.niveau.toFixed(4) };
    console.log(id.padEnd(4), e.genre.padEnd(14), `${e.bpm}→${a.bpm}`.padEnd(12), a.surTempo.toFixed(2), okT ? "  " : "XX", `${nomCle(e.cle)}→${nomCle(a.cle)}`.padEnd(36), okC ? "  " : "x" + ec, "un", a.un.toFixed(2), "| rendu", Math.round(tr), "analyse", Math.round(ta), "| crête", crete.toFixed(2), "rms", db(c[0]), nv.join(" "), "|", Object.entries(a.presences).map(([k, v]) => k.slice(0, 3) + v.toFixed(2)).join(" "));
}
console.log(`tempo à ±1 (morceaux rythmés) : ${bonT}/${rythmes} ; tonalité exacte : ${bonC}/${ids.length} ; exacte ou voisine : ${voisin}/${ids.length} ; accords partageant au moins deux notes avec la partition : ${Math.round(accOk / accN * 100)} % de ${accN} mesures`);
if (process.argv.includes("--ecrire")) { fs.writeFileSync(RACINE + "/src/donnees/esquisses.json", JSON.stringify(res)); console.log("src/donnees/esquisses.json écrit"); }
