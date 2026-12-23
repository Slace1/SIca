import { useContext, useState } from "react";
import { Search, Person, Chat, ExitToApp } from "@mui/icons-material";
import { AuthContext } from "../../context/AuthContext";
import { Posts, Users, lire, qui } from "../../dummyData";
import Avatar from "../Avatar";
import "./topbar.css";

export default function Topbar() {
    const { user, dispatch } = useContext(AuthContext);
    const [q, setQ] = useState("");
    const s = q.trim().toLowerCase();
    const res = s ? [
        ...Users.filter((u) => u.username.toLowerCase().includes(s)).map((u) => ({ k: "u" + u.id, t: u.username, d: u.desc, h: "#profile-" + u.id })),
        ...Posts.filter((p) => (p.title + p.genre).toLowerCase().includes(s)).map((p) => ({ k: p.id, t: p.title, d: p.genre + ", " + qui(p.userId).username, h: "#profile-" + p.userId })),
    ].slice(0, 7) : [];
    const conv = Object.keys(lire("conv", {})).length;
    return (
        <div className="topbar-container">
            <div className="topbarLeft"><a className="logo" href="#feed">Sica</a></div>
            <div className="topbarCenter">
                <div className="searchbar">
                    <Search className="searchIcon" />
                    <input id="search" placeholder="Search for" aria-label="Search for a friend, a track or a genre" className="searchInput" value={q} onChange={(e) => setQ(e.target.value)} />
                    {s && <div className="searchResults">{res.length ? res.map((r) => <a key={r.k} href={r.h} onClick={() => setQ("")}><b>{r.t}</b> {r.d}</a>) : <span>Nothing found for "{q}"</span>}</div>}
                </div>
            </div>
            <div className="topbarRight">
                <div className="topbarLinks"><a className="topbarLink" href="#feed">Homepage</a><a className="topbarLink" href="#profile">Timeline</a></div>
                <div className="topbarIcons">
                    <a className="topbarIconItem" href="#groups" aria-label="Friends and groups"><Person /><span className="topbarIconBadge">1</span></a>
                    <a className="topbarIconItem" href="#messenger" aria-label="Messages"><Chat />{conv > 0 && <span className="topbarIconBadge">{conv}</span>}</a>
                    <button className="topbarIconItem" aria-label="Log out" onClick={() => dispatch({ type: "LOGOUT" })}><ExitToApp /></button>
                </div>
                <a href="#profile" aria-label="Your profile"><Avatar user={user} className="topbarImg" /></a>
            </div>
        </div>
    );
}
