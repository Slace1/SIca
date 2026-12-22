import { useEffect, useRef, useState } from "react";
import Topbar from "../../components/topbar/Topbar";
import Avatar from "../../components/Avatar";
import { Users, Reponses, lire, ecrire, qui } from "../../dummyData";

export default function Messenger() {
    const [conv, setConv] = useState(lire("conv", {})), [id, setId] = useState(Object.keys(lire("conv", {})).pop() || null), [q, setQ] = useState(""), txt = useRef(), bas = useRef();
    const garder = (c) => { setConv(c); ecrire("conv", c); };
    useEffect(() => { bas.current?.scrollIntoView({ block: "nearest" }); }, [conv, id]);
    const envoyer = (e) => {
        e.preventDefault(); const v = txt.current.value.trim(); if (!v) return; txt.current.value = "";
        const c = { ...conv, [id]: [...(conv[id] || []), [1, v]] }; garder(c); const a = id;
        setTimeout(() => { const d = lire("conv", {}); garder({ ...d, [a]: [...(d[a] || []), [0, Reponses[(d[a] || []).length % Reponses.length]]] }); }, 1300);
    };
    return (
        <>
            <Topbar />
            <div className="messenger">
                <aside className="chatMenu"><input id="sf" className="chatMenuInput" placeholder="Search for friends" aria-label="Search for friends" value={q} onChange={(e) => setQ(e.target.value)} />
                    {Users.filter((u) => u.username.toLowerCase().includes(q.toLowerCase())).map((u) => <button key={u.id} className={"conversation" + (String(id) === String(u.id) ? " on" : "")} onClick={() => setId(String(u.id))}><Avatar user={u} className="rightbarProfileImg" /><span>{u.username}</span></button>)}</aside>
                <main className="chatBox">{id ? <>
                    <div className="chatBoxTop" aria-live="polite">{(conv[id] || []).map(([m, t], i) => <div key={i} className={"message" + (m ? " own" : "")}><Avatar user={m ? qui("me") : qui(id)} className="postProfileImg" /><p>{t}</p></div>)}<div ref={bas} /></div>
                    <form className="chatBoxBottom" onSubmit={envoyer}><textarea ref={txt} className="chatMessageInput" placeholder="Write something..." aria-label="Write something" onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) envoyer(e); }} /><button className="shareButton">Send</button></form>
                    <p className="chatNote">Demo: answers are automatic.</p></> : <span className="noConversationText">Open a conversation to start a chat</span>}</main>
            </div>
        </>
    );
}
