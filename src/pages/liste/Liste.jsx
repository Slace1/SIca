import { useState } from "react";
import Topbar from "../../components/topbar/Topbar";
import Sidebar from "../../components/sidebar/Sidebar";
import Rightbar from "../../components/rightbar/Rightbar";
import { Listes, lire, ecrire } from "../../dummyData";

export default function Liste({ page }) {
    const L = Listes[page], [on, setOn] = useState(lire("listes", []));
    const clic = (k) => { const n = on.includes(k) ? on.filter((x) => x !== k) : [...on, k]; setOn(n); ecrire("listes", n); };
    return (
        <>
            <Topbar />
            <div className="homeContainer">
                <Sidebar />
                <main className="projects"><div className="projectsWrapper"><h1 className="pageTitre">{L.titre}</h1>
                    {L.items.map(([t, d, n], i) => { const k = page + i, o = on.includes(k); return <article className="post ligneListe" key={k}><div><h2 className="projectTitle">{t}</h2><p>{d}</p><span className="etiquette">{n}</span></div><button className={"voteButton" + (o ? " on" : "")} aria-pressed={o} onClick={() => clic(k)}>{L.action[o ? 1 : 0]}</button></article>; })}
                </div></main>
                <Rightbar />
            </div>
        </>
    );
}
