// Chaque morceau a son ciel : heure du jour, temps qu'il fait, couleur de l'encre. Le bleu et le rose restent ceux de l'onde.
export const CIELS = {
    jour: { c: ["#d6f1ff", "#ece5ff", "#ffdbf1"], n: 0, d: "nuages", b: "#0c86d6", r: "#e0329f", h: ["#7fd0ff", "#ff9ddb"] },
    aube: { c: ["#fff1da", "#ffd6d2", "#d8d0ff"], n: 0, d: "poussiere", b: "#2378d8", r: "#e2407f", h: ["#ffd08a", "#ff9fb4"] },
    lagon: { c: ["#d2f6ec", "#b9e3fb", "#c4c8fb"], n: 0, d: "bulles", b: "#0a80b8", r: "#c93aa8", h: ["#7fe6d8", "#a9b4ff"] },
    givre: { c: ["#f1f8ff", "#cbe1fa", "#b4c0ee"], n: 0, d: "neige", b: "#1670c4", r: "#b43fae", h: ["#ffffff", "#c9b8ff"] },
    fete: { c: ["#ffe4ad", "#ffbca4", "#ffa3d0"], n: 0, d: "confettis", b: "#1569c9", r: "#d61f86", h: ["#fff0a8", "#ff8fc4"] },
    crepuscule: { c: ["#232a78", "#70389f", "#b23f78"], n: 1, d: "filantes", b: "#5fc8ff", r: "#ff8fd0", h: ["#4a62e6", "#ff6fa8"] },
    nuit: { c: ["#060c24", "#181346", "#40144c"], n: 1, d: "etoiles", b: "#38c0ff", r: "#ff58bd", h: ["#1d3fa8", "#8f1f86"] },
    orage: { c: ["#0d2230", "#17465a", "#3b3778"], n: 1, d: "pluie", b: "#4fe0f0", r: "#ff7ac8", h: ["#1f7f96", "#6b3fae"] },
};
const PAR_GENRE = { House: "jour", Techno: "nuit", "Lo-fi": "aube", "Future bass": "crepuscule", Trap: "orage", Ambient: "lagon", "Drum and bass": "nuit", Synthwave: "orage", "Afro house": "fete", Disco: "fete", Piano: "aube" }, EXCEPTIONS = { p1: "jour", p8: "fete", p9: "givre", p10: "crepuscule", p13: "nuit", p14: "orage", p2: "fete", p20: "crepuscule", p19: "givre", p11: "aube", p16: "nuit" };
export const cielDe = (m) => { const id = m.de || m.id; if (EXCEPTIONS[id]) return EXCEPTIONS[id]; if (m.genre && PAR_GENRE[m.genre]) return PAR_GENRE[m.genre]; const j = m.cle?.mineur ? 0 : 1, e = m.energie ?? .5, k = [...m.id].reduce((s, c) => s + c.charCodeAt(0), 0) % 2; return j ? (e > .55 ? (k ? "fete" : "jour") : k ? "aube" : "givre") : e > .55 ? (k ? "nuit" : "orage") : k ? "crepuscule" : "lagon"; };
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const melRGB = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
export const css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(",")},${a})`;
const cache = {}; export const ciel = (nom) => (cache[nom] ||= (() => { const s = CIELS[nom]; return { nom, n: s.n, d: s.d, c: s.c.map(rgb), b: rgb(s.b), r: rgb(s.r), h: s.h.map(rgb), e: rgb(s.n ? "#ffffff" : "#14283c"), chaud: rgb(s.n ? "#ffc861" : "#ff8a3c") }; })());
export const melCiel = (a, b, k) => ({ nom: k > .5 ? b.nom : a.nom, n: a.n + (b.n - a.n) * k, d: k > .5 ? b.d : a.d, fd: Math.abs(k - .5) * 2, c: a.c.map((v, i) => melRGB(v, b.c[i], k)), b: melRGB(a.b, b.b, k), r: melRGB(a.r, b.r, k), h: a.h.map((v, i) => melRGB(v, b.h[i], k)), e: k > .5 ? b.e : a.e, chaud: melRGB(a.chaud, b.chaud, k) });
export const fondCss = (nom) => { const s = CIELS[nom]; return `radial-gradient(90vmax 70vmax at 12% 8%, ${s.h[0]}66, transparent 70%), radial-gradient(90vmax 80vmax at 92% 88%, ${s.h[1]}55, transparent 70%), linear-gradient(168deg, ${s.c[0]}, ${s.c[1]} 55%, ${s.c[2]})`; };

// Ce qui vit dans le ciel : poussières dorées, bulles, neige, confettis, étoiles, pluie…
const graines = Array.from({ length: 90 }, (_, i) => { const f = (k) => { const v = Math.sin(i * k + k) * 43758.5; return v - Math.floor(v); }; return [f(12.9), f(78.2), f(37.7), f(3.3)]; });
let petit; // le ciel est flou par nature : on le peint six fois plus petit, puis on l'agrandit. Gros gain sur les téléphones.
export function peindreFond(x, W, H, S, T, pos, niv = 0, lueurs) {
    const R = 6, w = Math.ceil(W / R), h = Math.ceil(H / R); petit ||= document.createElement("canvas"); if (petit.width !== w || petit.height !== h) { petit.width = w; petit.height = h; } const y = petit.getContext("2d"); y.setTransform(1 / R, 0, 0, 1 / R, 0, 0);
    const g = y.createLinearGradient(0, 0, W * .25, H); g.addColorStop(0, css(S.c[0])); g.addColorStop(.52, css(S.c[1])); g.addColorStop(1, css(S.c[2])); y.fillStyle = g; y.fillRect(0, 0, W + R, H + R);
    const G = Math.max(W, 520); for (let i = 0; i < 7; i++) { const a = i * 2.4, X = W * (.5 + .62 * Math.cos(a + T * (.02 + i % 3 * .012))), Y = ((a * 173 - pos * .09) % (H * 1.5) + H * 1.5) % (H * 1.5) - H * .25, r = (.36 + (i % 4) * .1) * G * (1 + niv * .12), q = y.createRadialGradient(X, Y, 0, X, Y, r), c = S.h[i % 2]; q.addColorStop(0, css(c, .41)); q.addColorStop(1, css(c, 0)); y.fillStyle = q; y.fillRect(X - r, Y - r, r * 2, r * 2); }
    lueurs?.(y); const lisse = x.imageSmoothingQuality; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = "high"; x.drawImage(petit, 0, 0, w * R, h * R); x.imageSmoothingQuality = lisse;
    const f = S.fd ?? 1; x.save();
    graines.forEach(([a, b, c, d], i) => {
        const bx = a * W, by = (v, k) => (((b * H * 1.2 + T * v - pos * k) % (H * 1.2)) + H * 1.2) % (H * 1.2) - H * .1;
        if (S.d === "etoiles" || S.d === "filantes") { const y = by(0, .03 + d * .05); x.globalAlpha = f * (.25 + .7 * Math.abs(Math.sin(T * (.4 + c) + i))) * (S.d === "filantes" && i % 2 ? .4 : 1); x.fillStyle = "#fff"; x.beginPath(); x.arc(bx, y, .5 + c * 1.5, 0, 7); x.fill(); if (S.d === "filantes" && i < 3) { const u = ((T * .09 + a) % 1) * 5; if (u < 1) { x.globalAlpha = f * Math.sin(u * 3.14) * .8; x.strokeStyle = "#fff"; x.lineWidth = 1.4; const X = b * W + u * 240, Y = c * H * .5 + u * 120; x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 70, Y - 35); x.stroke(); } } }
        else if (S.d === "pluie") { const y = by(520 + c * 320, .2), X = (bx + (y * -.12) + W) % W; x.globalAlpha = f * (.1 + d * .28); x.strokeStyle = "#bfefff"; x.lineWidth = .8 + c * .7; x.beginPath(); x.moveTo(X, y); x.lineTo(X + 2.4, y - 18 - c * 22); x.stroke(); }
        else if (S.d === "neige") { const y = by(18 + c * 30, .07), X = bx + Math.sin(T * (.3 + d * .5) + i) * 16; x.globalAlpha = f * (.5 + d * .5); x.fillStyle = "#fff"; x.beginPath(); x.arc(X, y, 1 + c * 3, 0, 7); x.fill(); }
        else if (S.d === "bulles" && i < 46) { const y = by(-14 - c * 26, .1), X = bx + Math.sin(T * .6 + i) * 10; x.globalAlpha = f * (.25 + d * .4); x.strokeStyle = "#fff"; x.lineWidth = 1.2; x.beginPath(); x.arc(X, y, 2 + c * 9, 0, 7); x.stroke(); }
        else if (S.d === "confettis" && i < 60) { const y = by(26 + c * 40, .12), X = bx + Math.sin(T + i) * 14, w = 3 + c * 4; x.globalAlpha = f * .75; x.fillStyle = ["#1a95e0", "#e0329f", "#fff", "#ffb300"][i % 4]; x.save(); x.translate(X, y); x.rotate(T * (d - .5) * 4 + i); x.scale(1, Math.abs(Math.cos(T * (1 + d) + i)) + .15); x.fillRect(-w / 2, -w, w, w * 2); x.restore(); }
        else if (S.d === "poussiere") { const y = by(-6 - c * 10, .06), X = bx + Math.sin(T * .3 + i * 2) * 22; x.globalAlpha = f * (.25 + .5 * Math.abs(Math.sin(T * .7 + i))); x.fillStyle = i % 3 ? "#fff" : "#ffb648"; x.beginPath(); x.arc(X, y, .8 + c * 2, 0, 7); x.fill(); }
    });
    x.restore();
}
