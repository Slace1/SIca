// Un petit fabricant de PDF, sans bibliothèque : texte (police Helvetica, accents compris), traits et rectangles.
const CP = { "€": 128, "…": 133, "’": 146, "‘": 145, "“": 147, "”": 148, "–": 150, "—": 151, "œ": 156, "Œ": 140, "·": 183 };
const large = (c) => { const i = c - 32; if (c === 64) return 1015; if (c === 87) return 944; if (c === 77 || c === 109) return 833; if (c === 119) return 722; if (c === 37) return 889; if ("iljI.,:;'!|".includes(String.fromCharCode(c))) return 250; if ("ftr() -".includes(String.fromCharCode(c))) return 310; if (c >= 65 && c <= 90) return 690; return i >= 0 ? 550 : 500; };
const oct = (s) => [...s.normalize("NFC")].map((c) => { const k = CP[c] ?? c.charCodeAt(0); return k > 255 ? 63 : k; });
export const largeur = (s, t) => oct(s).reduce((w, c) => w + large(c), 0) / 1000 * t;
export class PDF {
    constructor() { this.pages = []; this.page(); }
    page() { this.o = []; this.pages.push(this.o); this.y = 790; return this; }
    texte(s, x, y, t = 11, { gras = false, coul = [.08, .16, .24] } = {}) { const e = oct(s).map((c) => (c === 40 || c === 41 || c === 92 ? "\\" + String.fromCharCode(c) : c > 126 ? "\\" + c.toString(8).padStart(3, "0") : String.fromCharCode(c))).join(""); this.o.push(`BT /${gras ? "G" : "N"} ${t} Tf ${coul.join(" ")} rg ${x.toFixed(1)} ${y.toFixed(1)} Td (${e}) Tj ET`); return this; }
    para(s, x, w, t = 11, o = {}) { const L = []; let l = ""; for (const m of s.split(" ")) { const q = l ? l + " " + m : m; if (largeur(q, t) > w && l) { L.push(l); l = m; } else l = q; } if (l) L.push(l); for (const q of L) { if (this.y < 60) this.page(); this.texte(q, x, this.y, t, o); this.y -= t * 1.42; } return this; }
    boite(x, y, w, h, coul) { this.o.push(`${coul.join(" ")} rg ${x} ${y} ${w} ${h} re f`); return this; }
    trait(x1, y1, x2, y2, coul = [.08, .16, .24], e = .8) { this.o.push(`${coul.join(" ")} RG ${e} w ${x1} ${y1} m ${x2} ${y2} l S`); return this; }
    octets(titre = "SICA") {
        const obj = [], n = this.pages.length; obj[1] = "<< /Type /Catalog /Pages 2 0 R >>"; obj[2] = `<< /Type /Pages /Count ${n} /Kids [${this.pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}] >>`; obj[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"; obj[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
        this.pages.forEach((o, i) => { const s = o.join("\n"); obj[5 + i * 2] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /N 3 0 R /G 4 0 R >> >> /Contents ${6 + i * 2} 0 R >>`; obj[6 + i * 2] = `<< /Length ${s.length} >>\nstream\n${s}\nendstream`; }); const inf = obj.length; obj[inf] = `<< /Title (${oct(titre).map((c) => (c > 126 ? "\\" + c.toString(8).padStart(3, "0") : /[()\\]/.test(String.fromCharCode(c)) ? "\\" + String.fromCharCode(c) : String.fromCharCode(c))).join("")}) /Producer (SICA) >>`;
        let s = "%PDF-1.4\n"; const pos = []; for (let i = 1; i < obj.length; i++) { pos[i] = s.length; s += `${i} 0 obj\n${obj[i]}\nendobj\n`; } const x = s.length; s += `xref\n0 ${obj.length}\n0000000000 65535 f \n` + pos.slice(1).map((p) => String(p).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${obj.length} /Root 1 0 R /Info ${inf} 0 R >>\nstartxref\n${x}\n%%EOF`; return Uint8Array.from(s, (c) => c.charCodeAt(0));
    }
}
