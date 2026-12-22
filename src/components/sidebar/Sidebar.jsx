import { RssFeed, Group, WorkOutlined, HelpOutlined, Event, School } from "@mui/icons-material";
import { useState } from "react";
import { Users } from "../../dummyData";
import Avatar from "../Avatar";
import "./sidebar.css";

const LIENS = [["feed", "Feed", RssFeed], ["groups", "Groups", Group], ["projects", "Projects", WorkOutlined], ["questions", "Questions", HelpOutlined], ["events", "Events", Event], ["courses", "Courses", School]];
export default function Sidebar() {
    const [tout, setTout] = useState(false);
    const ici = location.hash.slice(1) || "feed";
    return (
        <nav className="sidebar" aria-label="Menu">
            <div className="sidebarWrapper">
                <ul className="sidebarList">
                    {LIENS.map(([id, t, I]) => <li key={id}><a className={"sidebarListItem" + (ici === id ? " actif" : "")} href={"#" + id} aria-current={ici === id ? "page" : undefined}><I className="sidebarIcon" /><span className="sidebarListItemText">{t}</span></a></li>)}
                </ul>
                <button className="sidebarButton" onClick={() => setTout(!tout)}>{tout ? "Show less" : "Show more"}</button>
                <hr className="sidebarHR" />
                <ul className="sidebarFriendList">
                    {Users.slice(0, tout ? 7 : 4).map((u) => <li key={u.id}><a className="sidebarFriend" href={"#profile-" + u.id}><Avatar user={u} className="sidebarFriendImg" /><span className="sidebarFriendName">{u.username}</span></a></li>)}
                </ul>
            </div>
        </nav>
    );
}
