import { useState } from "react";
import Topbar from "../../components/topbar/Topbar";
import Sidebar from "../../components/sidebar/Sidebar";
import Rightbar from "../../components/rightbar/Rightbar";
import Share from "../../components/share/Share";
import Avatar from "../../components/Avatar";
import { ProjectsData, lire, ecrire, qui } from "../../dummyData";
import "./projects.css";

let ajoutes = [];
export default function Projects() {
    const [neufs, setNeufs] = useState(ajoutes), [v, setV] = useState(lire("votes", []));
    const voter = (id) => { const n = v.includes(id) ? v.filter((x) => x !== id) : [...v, id]; setV(n); ecrire("votes", n); };
    const ecrireA = (p) => { const c = lire("conv", {}), m = "Hi, about \"" + p.title + "\": I can help."; ecrire("conv", { ...c, [p.userId]: [...(c[p.userId] || []), [1, m]] }); location.hash = "messenger"; };
    return (
        <>
            <Topbar />
            <div className="homeContainer">
                <Sidebar />
                <main className="projects"><div className="projectsWrapper">
                    <Share projet onShare={(p) => { ajoutes = [p, ...ajoutes]; setNeufs(ajoutes); }} />
                    {[...neufs, ...ProjectsData].map((p) => { const u = qui(p.userId); return (
                        <article className="post" key={p.id}><div className="postWrapper">
                            <div className="postTopLeft"><Avatar user={u} className="postProfileImg" /><a className="postUsername" href={"#profile-" + p.userId}>{u.username}</a><span className="postDate">{p.date}</span></div>
                            <h2 className="projectTitle">{p.title}</h2><p>{p.desc}</p>
                            <div className="postBottom"><span className="etiquette">{p.need}</span><div className="postBottomLeft"><button className="voteButton" aria-pressed={v.includes(p.id)} onClick={() => voter(p.id)}>{(p.votes || 0) + (v.includes(p.id) ? 1 : 0)} votes</button>{p.userId !== "me" && <button className="shareButton" onClick={() => ecrireA(p)}>I can help</button>}</div></div>
                        </div></article>); })}
                </div></main>
                <Rightbar />
            </div>
        </>
    );
}
