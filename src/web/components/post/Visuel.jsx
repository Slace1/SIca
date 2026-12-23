import { useEffect, useRef } from "react";
import { niveaux } from "../../audio";

// Les lignes rouge et bleue de l'ancien feed.css, devenues une vague qui réagit au son.
const FONDS = [["#8cd0ef", "#f3c4ee"], ["#c9ecfb", "#d380c8"], ["#7fc9ec", "#ffe3f7"], ["#e7c6f1", "#8cd0ef"], ["#ffd1f3", "#6cc3ea"]];
export default function Visuel({ seed, actif }) {
    const ref = useRef();
    useEffect(() => {
        const c = ref.current, x = c.getContext("2d"), calme = matchMedia("(prefers-reduced-motion:reduce)").matches; let id, vu = true;
        const ob = new IntersectionObserver(([e]) => { vu = e.isIntersecting; }); ob.observe(c);
        const [A, B] = FONDS[seed % 5];
        const f = (ms) => {
            id = requestAnimationFrame(f); if (!vu) return;
            const w = c.clientWidth, h = c.clientHeight, r = Math.min(devicePixelRatio || 1, 2); if (c.width !== w * r || c.height !== h * r) { c.width = w * r; c.height = h * r; }
            x.setTransform(r, 0, 0, r, 0, 0);
            const n = actif ? niveaux() : null, lo = n ? (n[1] + n[2] + n[3]) / 765 : .12, mi = n ? (n[8] + n[12] + n[18]) / 765 : .15, t = calme ? seed : ms / 1000 * (actif ? 1 : .28) + seed * 3;
            const g = x.createLinearGradient(0, 0, w * .7, h); g.addColorStop(0, A); g.addColorStop(1, B); x.fillStyle = g; x.fillRect(0, 0, w, h);
            for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, q = (.12 + .1 * ((i * 37) % 10) / 10) * w * (1 + lo * .5); x.beginPath(); x.arc(w * (.5 + .46 * Math.sin(a + t * .13)), h * (.5 + .42 * Math.cos(a * 1.7 + t * .1)), q, 0, 7); x.fillStyle = "rgba(255,255,255," + (.1 + .06 * (i % 3)) + ")"; x.fill(); }
            [["#CE1B5F", .8, 4], ["#06A1C4", .85, 4], ["#ffffff", .95, 2.5], ["#d851c6", .6, 3], ["#3ab3eb", .7, 2]].forEach(([col, al, lw], k) => {
                x.beginPath(); for (let q = 0; q <= w; q += 5) { const u = q / w, e = Math.sin(Math.PI * u) ** 1.4, v = n ? n[4 + Math.floor(u * 50)] / 255 : .3; x[q ? "lineTo" : "moveTo"](q, h * .5 + e * (Math.sin(u * (9 + k * 2.3 + seed % 4) + t * (1.4 + k * .35) + k) * h * (.1 + .24 * lo) + Math.sin(u * 40 + t * 5 + k * 2) * h * .13 * v * (mi + .15))); }
                x.strokeStyle = col; x.globalAlpha = al; x.lineWidth = lw; x.stroke();
            }); x.globalAlpha = 1;
        };
        id = requestAnimationFrame(f); return () => { cancelAnimationFrame(id); ob.disconnect(); };
    }, [seed, actif]);
    return <canvas ref={ref} className="postVisuel" aria-hidden="true" />;
}
