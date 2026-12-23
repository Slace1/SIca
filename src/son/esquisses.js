// Les morceaux de démonstration : des partitions, pas des fichiers. Le navigateur les joue une fois, hors ligne,
// et garde le résultat. Chacun a son tempo, sa tonalité, ses accords et sa mélodie écrite à la main.
import { note, frappe, montee, vague, salle, echo, finir, poser, vide } from "./synthese.js";
import { souffle } from "./fft.js";
import { gamme } from "./analyse.js";

// mélodies : « degré.durée » en doubles-croches ; v5 = une octave plus bas ; - = silence ; | = barre de mesure (décorative)
export const PARTITIONS = {
    p1: { genre: "Future bass", bpm: 150, ton: 5, acc: [4, 5, 3, 6], lead: "choeur", mel: "5.3 6.3 8.4 6.2 5.4 | 3.3 5.3 6.6 5.4 | 9.3 8.3 6.4 8.2 5.4 | 6.2 5.2 3.4 2.4 -.4" },
    p2: { genre: "House", bpm: 124, ton: 7, acc: [1, 6, 2, 5], lead: "corde", mel: "3.2 -.1 3.1 5.2 6.2 -.2 5.2 3.2 2.2 | 1.2 2.2 3.4 -.4 v6.4 | 3.2 -.1 3.1 5.2 8.2 -.2 6.2 5.2 6.2 | 5.6 3.2 2.4 -.4" },
    p3: { genre: "Ambient", bpm: 64, ton: 2, acc: [1, 1, 4, 4, 6, 5, 4, 1], lead: "verre", mes: 16, mel: "5.12 6.4 | 9.8 8.8 | 3.12 2.4 | 1.10 -.6 | 5.12 8.4 | 10.8 9.8 | 6.12 5.4 | 3.12 -.4" },
    p4: { genre: "Techno", bpm: 134, ton: 5, min: 1, acc: [1, 1, 1, 6], lead: "fil", mel: "1.1 -.2 1.1 -.2 3.2 1.2 -.1 v7.2 1.3 | -.3 1.1 -.2 4.2 3.2 1.2 v7.2 v5.2 | 1.1 -.2 1.1 -.2 3.2 1.2 -.1 5.2 4.3 | 3.2 1.2 v7.4 1.4 -.4" },
    p5: { genre: "Lo-fi", bpm: 78, ton: 3, acc: [2, 5, 1, 6], lead: "velours", mes: 24, mel: "-.2 5.2 6.2 8.2 9.4 8.2 6.2 | 5.6 3.4 -.6 | -.2 3.2 5.2 6.2 8.4 6.2 5.2 | 2.6 3.2 1.4 -.4" },
    p6: { genre: "Drum and bass", bpm: 174, ton: 9, min: 1, acc: [1, 6, 3, 7], lead: "soie", mes: 40, mel: "1.4 3.4 5.6 4.2 | 3.4 4.4 1.8 | 1.4 3.4 7.6 5.2 | 4.4 3.4 2.8" },
    p7: { genre: "Trap", bpm: 142, ton: 1, min: 1, acc: [1, 6, 1, 5], mes: 32, mel: "" },
    p8: { genre: "Future bass", bpm: 155, ton: 2, acc: [1, 5, 6, 4], lead: "verre", mel: "8.2 8.2 5.2 8.2 9.2 8.2 5.4 | 10.2 10.2 8.2 10.2 12.4 10.4 | 8.2 8.2 5.2 8.2 9.2 10.2 9.4 | 6.4 8.4 5.6 -.2" },
    p9: { genre: "Ambient", bpm: 70, ton: 11, min: 1, acc: [1, 1, 3, 3, 6, 6, 5, 1], lead: "choeur", mes: 16, mel: "8.8 7.8 | 5.12 3.4 | 4.8 5.8 | 2.14 -.2 | 8.8 10.8 | 9.12 7.4 | 6.8 5.8 | 1.14 -.2" },
    p10: { genre: "House", bpm: 122, ton: 7, min: 1, acc: [1, 6, 3, 7], lead: "orgue", mel: "5.3 5.3 4.2 3.4 1.4 | 3.3 3.3 4.2 5.4 -.4 | 8.3 8.3 7.2 5.4 4.4 | 3.2 4.2 3.2 1.6 -.4" },
    p11: { genre: "Lo-fi", bpm: 82, ton: 8, acc: [4, 3, 2, 1], lead: "piano", mes: 24, mel: "3.4 2.2 1.2 v6.6 -.2 | 2.4 1.2 v6.2 v5.6 -.2 | 3.4 5.2 6.2 5.4 3.4 | 2.4 3.4 1.6 -.2" },
    p12: { genre: "Techno", bpm: 130, ton: 2, min: 1, acc: [1, 1, 6, 1], lead: "corde", mel: "1.3 1.3 2.2 -.2 1.2 v7.2 -.2 | 1.3 1.3 5.2 -.2 3.2 2.2 -.2 | 1.3 1.3 2.2 -.2 1.2 v7.2 -.2 | 6.4 5.4 3.4 2.4" },
    p13: { genre: "Trap", bpm: 140, ton: 7, min: 1, acc: [1, 6, 4, 5], lead: "verre", mel: "8.4 7.2 5.2 -.2 3.2 4.4 | 5.6 3.2 1.4 -.4 | 8.4 7.2 5.2 -.2 10.2 9.4 | 7.6 5.2 7.4 -.4" },
    p14: { genre: "Drum and bass", bpm: 172, ton: 4, min: 1, acc: [1, 7, 6, 5], lead: "fil", mes: 40, mel: "5.2 4.2 3.2 1.2 5.2 4.2 3.2 1.2 | 7.4 5.4 4.4 3.4 | 5.2 4.2 3.2 1.2 8.2 7.2 5.2 3.2 | 4.6 2.6 1.4" },
    p15: { genre: "Future bass", bpm: 146, ton: 10, acc: [1, 6, 4, 5], lead: "soie", mel: "1.4 5.4 8.8 | 7.4 5.4 6.8 | 4.4 6.4 10.8 | 9.4 8.4 9.8" },
    p16: { genre: "Ambient", bpm: 60, ton: 3, acc: [1, 5, 4, 1], lead: "nappe", mes: 15, mel: "10.16 | 9.8 8.8 | 5.16 | -.16 | 6.16 | 8.8 5.8 | 3.16 | -.16", phare: 1 },
    p17: { genre: "Synthwave", bpm: 108, ton: 6, min: 1, acc: [1, 6, 3, 7], lead: "soie", mes: 28, mel: "5.6 8.2 7.4 5.4 | 6.6 5.2 3.8 | 4.6 5.2 6.4 4.4 | 5.12 -.4 | 5.6 8.2 10.4 9.4 | 8.6 7.2 5.8 | 6.4 5.4 4.4 2.4 | 1.12 -.4" },
    p18: { genre: "Afro house", bpm: 118, ton: 0, min: 1, acc: [1, 4, 1, 7], lead: "corde", mel: "1.2 -.1 3.1 4.2 -.1 5.3 4.2 3.2 1.2 | -.2 v7.2 1.2 3.4 -.6 | 1.2 -.1 3.1 4.2 -.1 5.3 7.2 5.2 4.2 | 5.4 4.2 3.2 1.4 -.4" },
    p19: { genre: "Piano", bpm: 92, ton: 7, acc: [1, 4, 5, 3, 6, 4, 5, 1], lead: "piano", mes: 24, mel: "5.4 3.4 8.6 7.2 | 6.4 4.4 8.8 | 7.4 5.4 9.6 8.2 | 7.4 6.4 5.8 | 10.6 9.2 8.4 5.4 | 6.6 8.2 10.8 | 9.4 8.4 7.4 6.4 | 8.12 -.4" },
    p20: { genre: "Disco", bpm: 116, ton: 4, acc: [1, 3, 4, 5], lead: "fil", mel: "1.2 1.2 3.2 5.2 6.4 5.4 | 3.2 5.2 6.2 5.2 3.4 -.4 | 1.2 1.2 3.2 5.2 8.4 6.4 | 5.2 3.2 2.2 3.2 1.4 -.4" },
};
export const PARTIES = ["batterie", "basse", "accords", "melodie"];
// forme générale : quelles parties jouent, section par section [mesures, parties, intensité]
const FORMES = {
    calme: [[2, "a", .5], [6, "am", .8], [4, "abm", 1], [99, "am", .7]],
    club: [[4, "d", .6], [4, "db", .75], [8, "dbam", 1], [4, "am", .55], [8, "dbam", 1], [99, "db", .7]],
    chanson: [[4, "a", .55], [4, "dba", .75], [4, "am", .6], [8, "dbam", 1], [4, "am", .55], [99, "dbam", 1]],
    lent: [[2, "a", .6], [6, "dba", .85], [8, "dbam", 1], [99, "am", .7]],
};
const FORME = { Ambient: "calme", Piano: "lent", "Lo-fi": "lent", House: "club", Techno: "club", "Afro house": "club", Disco: "chanson", Synthwave: "chanson", "Future bass": "chanson", Trap: "chanson", "Drum and bass": "chanson" };

export function esquisse(id) {
    const P = PARTITIONS[id], mes = P.mes || 32, T = 60 / P.bpm, B = T * 4, pas = T / 4, cle = { tonique: P.ton, mineur: !!P.min }, G = gamme(cle), deg = (d, base) => { const i = d - 1; return base + G[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); };
    const ton = (P.ton + 5) % 12 - 5, lead = 72 + ton, acc = (d) => [0, 2, 4, 6].map((k) => { let n = deg(d + k, 60 + ton); while (n > 72) n -= 12; while (n < 55) n += 12; return n; }).sort((a, b) => a - b), basse = (d) => { let n = deg(d, 36 + ton); while (n > 45) n -= 12; while (n < 31) n += 12; return n; };
    const motif = []; let u = 0; for (const j of (P.mel || "").split(/[\s|]+/).filter(Boolean)) { const [a, l] = j.split("."), n = +l; if (a !== "-") motif.push([u, n, a[0] === "v" ? deg(+a.slice(1), lead - 12) : deg(+a, lead)]); u += n; } const long = Math.max(1, u);
    const sections = []; let m = 0; for (const [n, q, i] of FORMES[FORME[P.genre]]) { if (m >= mes) break; const k = Math.min(n, mes - m); sections.push({ m, n: k, d: q.includes("d"), b: q.includes("b"), a: q.includes("a"), l: q.includes("m"), i }); m += k; }
    const melodie = []; for (const s of sections) if (s.l) for (let p = 0; p < s.n * 16; p += long) for (const [a, l, h] of motif) if (p + a < s.n * 16) melodie.push([(s.m * 16 + p + a) * pas, Math.min(l, s.n * 16 - p - a) * pas * .96, h]);
    return { id, ...P, cle, mes, duree: mes * B, B, T, pas, sections, melodie, un: 0, accords: Array.from({ length: mes }, (_, m) => { const d = P.acc[m % P.acc.length], f = deg(d, P.ton) % 12, t = deg(d + 2, P.ton) % 12; return [f, (t - f + 12) % 12 === 3 ? 1 : 0]; }), rendre };

    // Rendu : chaque note n'est calculée qu'une fois, puis posée partout où elle sert. Renvoie [gauche, droite].
    async function rendre(sr = 44100, { debut = 0, mesures = mes, parties = PARTIES, dire } = {}) {
        const fin = Math.min(mes, debut + mesures), n = Math.round((fin - debut) * B * sr), amb = P.genre === "Ambient", cache = new Map(), une = (k, f) => { let v = cache.get(k); if (!v) cache.set(k, v = f()); return v; };
        const voie = (g, r = 0, e = 0) => ({ s: vide(n), g, r, e }), D = voie(.95, .05), Bs = voie(.8), A = voie(.5, .28, .05), L = voie(.62, .3, .32), X = voie(.5, .5), rel = amb || P.genre === "Piano" ? 0 : { Techno: .35, "Lo-fi": .3, Trap: .25, "Drum and bass": .35, Disco: .45 }[P.genre] ?? .72;
        const joue = (z) => parties.includes(z), coups = [];
        for (const s of sections) for (let k = 0; k < s.n; k++) { const me = s.m + k; if (me < debut || me >= fin) continue; mesure(me, s, k, (me - debut) * B); dire?.((me - debut) / (fin - debut) * .8); if (k % 2) await souffle(); }
        // la grosse caisse fait respirer le reste
        const pompe = new Float32Array(n).fill(1); if (rel) { const l = Math.floor(Math.min(.3, T * .85) * sr); for (const t of coups) { const o = Math.round(t * sr); for (let i = 0; i < l && o + i < n; i++) pompe[o + i] = 1 - rel * (1 - i / l); } }
        const sec = vide(n), rv = vide(n), ec = vide(n); for (const v of [D, Bs, A, L, X]) { const p = v === D || v === X ? null : pompe; for (let c = 0; c < 2; c++) { const x = v.s[c], a = sec[c], r = rv[c], e = ec[c]; for (let i = 0; i < n; i++) { const y = x[i] * v.g * (p ? p[i] : 1); a[i] += y; r[i] += y * v.r; e[i] += y * v.e; } } }
        await souffle(); const E = echo(ec[0], ec[1], sr, T * .75); for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) { sec[c][i] += E[c][i] * .5; rv[c][i] += E[c][i] * .4; } dire?.(.88); await souffle();
        const R = salle(rv[0], rv[1], sr, amb ? 4.5 : 2, amb ? .3 : .45), gr = amb ? .9 : .6; for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) sec[c][i] += R[c][i] * gr; await souffle(); finir(sec[0], sec[1], sr); dire?.(1); return sec;

        function mesure(me, s, k, t) {
            const g = P.genre, d = P.acc[me % P.acc.length], C = acc(d), R = basse(d), v = s.i, der = k === s.n - 1, O = (i) => Math.round((t + i * pas) * sr), F = (nom, i, z = 1) => poser(D.s, une(nom, () => frappe(nom, sr)), O(i), z), K = (nom, i, z = 1) => { if (joue("batterie")) F(nom, i, z); coups.push(t + i * pas); };
            const N = (b, nom, h, i, l, z) => { const q = Math.round(z * 12) / 12; poser(b.s, une(`${nom}/${h}/${l.toFixed(2)}/${q}`, () => note(nom, h, l * pas, q, sr)), O(i), z / q); };
            const bt = joue("batterie") && s.d, bs = joue("basse") && s.b, ac_ = joue("accords") && s.a, plein = s.i === 1;
            if (joue("batterie") && k === 0 && s.d && s.m) F("cymbale", 0, .9); if (ac_ && der && sections.some((q) => q.m === me + 1 && q.i === 1 && q.d)) poser(X.s, une("montee", () => montee(B, sr)), O(0));
            if (P.phare && joue("accords") && me % 3 === 0) { N(X, "verre", 87, 0, 8, .5); N(X, "nappe", 51, 0, 20, .7); }
            // la mélodie est commune à tous les genres
            if (joue("melodie") && s.l) for (const [a, l, h] of motif) { const p = (k * 16) % long, i = a - p; if (i >= 0 && i < 16) { N(L, P.lead, h, i, Math.min(l, s.n * 16 - k * 16 - i) * .96, .62 + .25 * v); if (plein && g === "Future bass") N(L, "verre", h + 12, i, l * .5, .22); } }
            if (g === "House" || g === "Disco" || g === "Afro house") {
                if (s.d) for (let i = 0; i < 16; i += 4) K(g === "Afro house" ? "kickDoux" : "kick", i); if (bt) { for (let i = 2; i < 16; i += 4) F("ouvert", i, .8 * v + .2); for (let i = 0; i < 16; i++) F(i % 2 ? "shaker" : "char", i, i % 4 === 2 ? .4 : .55 + .25 * ((i * 7) % 3) / 2); if (v > .7) { F("clap", 4); F("clap", 12); } if (g === "Afro house") { for (const [i, z] of [[0, .5], [3, .9], [6, .7], [7, .4], [10, 1], [11, .5], [14, .8]]) F(i % 4 === 3 ? "congaBas" : "conga", i, z); F("rim", 5, .8); F("rim", 13, .7); } if (der) { F("tomBas", 13, .6); F("tom", 14, .8); F("tom", 15, 1); } }
                if (bs) { if (g === "Disco") for (let i = 0; i < 16; i += 2) N(Bs, "basse", R + (i % 4 ? 12 : 0), i, 1.6, i % 4 ? .5 : .75); else if (g === "Afro house") for (const [i, h, l] of [[0, 0, 3], [3, 12, 1], [6, 0, 2], [10, 7, 2], [14, 0, 2]]) N(Bs, "basse", R + h, i, l * .9, .6); else for (const [i, h] of [[2, 0], [6, 0], [9, 12], [10, 0], [14, 0], [15, 7]]) N(Bs, "basse", R + h, i, 1.7, .62); }
                if (ac_) { const f = v > .7 ? "orgue" : "velours"; if (g === "Disco") { for (const i of [2, 5, 10, 13]) C.forEach((h) => N(A, "corde", h + 12, i, 1, .45)); C.forEach((h) => N(A, "nappe", h, 0, 15, .32)); } else if (g === "Afro house") { C.forEach((h) => N(A, "nappe", h, 0, 15.5, .4)); for (const i of [3, 8, 11]) C.slice(1).forEach((h) => N(A, "velours", h, i, 1.4, .5)); } else for (const i of v > .7 ? [0, 3, 6, 10, 13] : [0, 6]) C.forEach((h) => N(A, f, h, i, v > .7 ? 1.7 : 5, .55)); }
            }
            if (g === "Techno") {
                if (s.d) for (let i = 0; i < 16; i += 4) K("kickDur", i); if (bt) { for (let i = 2; i < 16; i += 4) F("ouvert", i, .9 * v); for (let i = 0; i < 16; i++) F("char", i, .3 + .4 * ((i * 5 + me) % 4) / 3); if (v > .7) { F("clap", 4, .7); F("clap", 12, .7); if (k % 2) F("rim", 11); F("rim", 7, .8); } if (der) for (let i = 8; i < 16; i++) F("caisse", i, .15 + (i - 8) * .07); }
                if (bs) for (let i = 0; i < 16; i++) if (i % 4) N(Bs, "basse", R + (i === 11 || i === 7 ? 12 : 0), i, .8, .25 + .3 * (k % 8) / 8 + (i % 4 === 2 ? .15 : 0)); if (ac_) { if (k % 2 === 0) for (const i of [3, 11]) [C[0], C[1], C[2]].forEach((h) => N(A, "soie", h, i, 1.3, .6)); C.slice(0, 3).forEach((h) => N(A, "nappe", h - 12, 0, 15.6, .34)); }
            }
            if (g === "Lo-fi") {
                if (s.d) { K("kickDoux", 0); K("kickDoux", 7, .7); K("kickDoux", 10, .9); } if (bt) { F("rim", 4, .8); F("caisse", 4, .42); F("caisse", 12, .5); for (let i = 0; i < 16; i += 2) F("char", i + (i % 4 ? .22 : 0), i % 4 ? .35 : .6); if (der) F("caisse", 15, .2); }
                if (bs) { N(Bs, "sub", R + 12, 0, 6, .65); N(Bs, "sub", R + 12, 7, 2.5, .5); N(Bs, "sub", R + 19, 10, 4, .5); } if (ac_) { C.forEach((h, j) => N(A, "velours", h, j * .22, 8.5, .62)); C.forEach((h, j) => N(A, "velours", h, 10 + j * .15, 5, .42)); } if (joue("accords") && k % 2 === 0) craquement(t);
            }
            if (g === "Future bass") {
                if (s.d) { K("kick", 0); K("kick", 10, .9); if (plein) K("kick", 3, .7); } if (bt) { F("clap", 8); F("caisse", 8, .8); for (let i = 0; i < 16; i += 2) F("char", i, .6); if (k % 2) for (let i = 13; i < 16; i += .5) F("char", i, .45); if (der) for (let i = 8; i < 16; i++) F("caisse", i, .1 + (i - 8) * .06); }
                if (bs) for (const [i, l] of plein ? [[0, 2.8], [3, 2.8], [6, 3.6], [10, 5.6]] : [[0, 15]]) N(Bs, "sub", R, i, l, .8); if (ac_) { if (plein) for (const [i, l] of [[0, 2.6], [3, 2.6], [6, 1.6], [8, 1.8], [10, 2.4], [13, 2.6]]) C.concat(C[0] + 12).forEach((h) => N(A, "soie", h, i, l, .72)); else C.forEach((h, j) => { N(A, "nappe", h, 0, 15.4, .5); N(A, "corde", h + 12, (j * 3 + k * 2) % 16, 2, .35); N(A, "corde", h + 12, (j * 3 + 7) % 16, 2, .3); }); }
            }
            if (g === "Trap") {
                if (s.d) { K("kickDur", 0); K("kickDur", 6, .8); if (k % 2) K("kickDur", 11, .8); } if (bt) { F("clap", 8); F("caisse", 8, .6); for (let i = 0; i < 16; i++) F("char", i, i % 2 ? .35 : .7); if (k % 4 === 1) for (let i = 4; i < 6; i += 1 / 3) F("char", i, .55); if (k % 4 === 3) for (let i = 12; i < 16; i += .5) F("char", i, .3 + (i - 12) * .12); F("rim", 14, .5); }
                if (bs) { N(Bs, "sub", R, 0, 5.5, .95); N(Bs, "sub", R, 6, 4.5, .85); if (k % 2) N(Bs, "sub", R + (k % 4 === 3 ? -2 : 3), 11, 4.6, .85); } if (ac_) { C.slice(0, 3).forEach((h) => N(A, "nappe", h - 12, 0, 15.6, .5)); for (const [i, j] of [[0, 2], [3, 1], [6, 3], [10, 2], [12, 0]]) N(A, "verre", C[j] + 12, i, 2.5, .4); }
            }
            if (g === "Drum and bass") {
                if (s.d) { K("kick", 0); K("kick", 10, .95); } if (bt) { F("caisse", 4); F("caisse", 12); for (let i = 0; i < 16; i += 2) F("char", i, i % 4 ? .75 : .5); F("ouvert", 14, .6); for (const i of [7, 9, 15]) F("caisse", i, .16); for (let i = 1; i < 16; i += 2) F("shaker", i, .5); if (der) for (const i of [13, 14, 15]) F("caisse", i, .5); }
                if (bs) for (const [i, l, h] of k % 2 ? [[0, 5.6, 0], [6, 3.6, 0], [10, 5.4, 12]] : [[0, 9.6, 0], [10, 5.4, 0]]) { N(Bs, "sub", R, i, l, .75); N(Bs, "basse", R + h, i, l, .42); } if (ac_) { C.forEach((h) => N(A, "nappe", h, 0, 15.8, .5)); if (plein) for (const i of [3, 11]) C.forEach((h) => N(A, "velours", h + 12, i, 1.6, .42)); }
            }
            if (g === "Ambient") { if (ac_) C.forEach((h, j) => { N(A, "nappe", h, j * .3, 17, .6); N(A, "nappe", h - 12, 0, 16, .32); if ((me + j) % 3 === 0) N(A, "verre", h + 24, 2 + j * 3.5, 4, .22); }); if (bs) N(Bs, "sub", R + 12, 0, 15, .32); if (joue("accords") && k % 2 === 0) poser(X.s, une("vague", () => vague(B * 2, sr)), O(0), 1); }
            if (g === "Piano") { if (ac_) { const a = [C[0] - 12, C[1], C[2], C[3], C[2], C[1], C[2], C[3]]; a.forEach((h, j) => N(A, "piano", h, j * 2, 3, .46 + .1 * v - (j % 2) * .08)); } if (bs) { N(Bs, "piano", R + 12, 0, 14, .7); N(A, "nappe", C[0], 0, 15.6, .2); N(A, "nappe", C[2], 0, 15.6, .2); } if (bt && plein) { for (let i = 0; i < 16; i += 2) F("shaker", i, .35); F("rim", 8, .3); } }
            if (g === "Synthwave") {
                if (s.d) for (const i of [0, 8]) K("kick", i); if (bt) { F("caisse", 4); F("caisse", 12); F("clap", 4, .5); F("clap", 12, .5); for (let i = 0; i < 16; i += 2) F("char", i, .5); if (der) { F("tom", 12, 1); F("tom", 13, .8); F("tomBas", 14, .9); F("tomBas", 15, .8); } }
                if (bs) for (let i = 0; i < 16; i++) N(Bs, "basse", R + (i % 4 === 3 ? 12 : 0), i, .85, .4 + (i % 4 ? 0 : .15)); if (ac_) { C.forEach((h) => N(A, "nappe", h, 0, 15.8, .52)); for (let i = 0; i < 16; i += 2) N(A, "corde", C[(i / 2) % 4] + 12, i, 1.4, .3); }
            }
        }
        function craquement(t) { for (let i = 0; i < 9; i++) poser(X.s, une("char", () => frappe("char", sr)), Math.round((t + ((i * 137) % 97) / 97 * B * 2) * sr), .1 + ((i * 53) % 10) / 90); }
    }
}
