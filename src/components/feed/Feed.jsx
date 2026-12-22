import { useEffect, useRef, useState } from "react";
import Share from "../share/Share";
import Post from "../post/Post";
import { jouer, stop, niveaux } from "../../audio";
import { Posts, lire } from "../../dummyData";
import "./feed.css";

let ajoutes = []; // publications de la session
export default function Feed({ userId }) {
    const base = userId ? Posts.filter((p) => String(p.userId) === String(userId)) : Posts;
    const [neufs, setNeufs] = useState(ajoutes), [tours, setTours] = useState(1), ref = useRef();
    const likes = lire("likes", []), poids = {}; Posts.forEach((p) => { if (likes.includes(p.id)) poids[p.genre] = (poids[p.genre] || 0) + 1; });
    const [ordre] = useState(() => [...base].sort((a, b) => (poids[b.genre] || 0) - (poids[a.genre] || 0)));
    const posts = [...(userId && userId !== "me" ? [] : neufs), ...Array.from({ length: userId ? 1 : tours }, (_, t) => ordre.map((p) => (t ? { ...p, id: p.id + "-" + t, seed: p.seed + t } : p))).flat()];
    // Si un morceau joue, le suivant démarre quand il arrive au centre de l'écran.
    useEffect(() => {
        const e = ref.current; let id;
        const f = () => { clearTimeout(id); id = setTimeout(() => {
            if (!userId && e.scrollTop + e.clientHeight * 2.5 > e.scrollHeight) setTours((t) => Math.min(t + 1, 12));
            if (!niveaux()) return; const m = e.getBoundingClientRect(), c = m.top + m.height / 2;
            const p = [...e.querySelectorAll(".postSon")].find((q) => { const r = q.getBoundingClientRect(); return r.top < c && r.bottom > c; });
            if (p && !p.classList.contains("joue")) { const x = posts.find((q) => q.id === p.dataset.id); if (x) jouer(x); }
        }, 140); };
        e.addEventListener("scroll", f, { passive: true }); return () => { e.removeEventListener("scroll", f); clearTimeout(id); };
    });
    useEffect(() => stop, []);
    return (
        <main className="feed"><div className={"feedWrapper" + (userId ? "" : " fluide")} ref={ref}>
            {(!userId || userId === "me") && <Share onShare={(p) => { ajoutes = [p, ...ajoutes]; setNeufs(ajoutes); }} />}
            {posts.length ? posts.map((p) => <Post key={p.id} post={p} cache={!userId && p.userId !== "me"} />) : <p className="vide">No track yet.</p>}
        </div></main>
    );
}
