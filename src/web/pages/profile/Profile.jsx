import { useState } from "react";
import Topbar from "../../components/topbar/Topbar";
import Sidebar from "../../components/sidebar/Sidebar";
import Feed from "../../components/feed/Feed";
import Rightbar from "../../components/rightbar/Rightbar";
import Avatar from "../../components/Avatar";
import { qui, lire, ecrire } from "../../dummyData";
import "./profile.css";

export default function Profile({ id }) {
    const user = qui(id), moi = user.id === "me", [f, setF] = useState(lire("follow", []).includes(user.id));
    const suivre = () => { const l = lire("follow", []); ecrire("follow", f ? l.filter((x) => x !== user.id) : [...l, user.id]); setF(!f); };
    return (
        <>
            <Topbar />
            <div className="profile">
                <Sidebar />
                <div className="profileRight">
                    <div className="profileCover">
                        <svg className="profileCoverImg" viewBox="0 0 1000 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="1000" height="250" fill="#dff0fb" /><circle cx="780" cy="70" r="42" fill="#fff" /><path d="M0 250L330 110l110 80 190-120 170 150 90-60 110 90z" fill="#fff" /><path d="M0 250l260-70 180 40 220-70 340 100z" fill="#f6d3f0" /></svg>
                        <Avatar user={user} className="profileUserImg" />
                    </div>
                    <div className="profileInfo">
                        <h1 className="profleInfoName">{user.username}</h1><span className="profileInfoDesc">{user.desc}</span>
                        {!moi && <button className="rightbarFollowButton" aria-pressed={f} onClick={suivre}>{f ? "Following" : "Follow"}</button>}
                    </div>
                    <div className="profileRightBottom"><Feed key={user.id} userId={user.id} /><Rightbar profile user={user} /></div>
                </div>
            </div>
        </>
    );
}
