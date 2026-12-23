import { useContext, useRef, useState } from "react";
import { PermMedia, Label, Room, EmojiEmotions } from "@mui/icons-material";
import { AuthContext } from "../../context/AuthContext";
import Avatar from "../Avatar";
import "./share.css";

const GENRES = ["House", "Techno", "Lo-fi", "Future bass", "Trap", "Ambient", "Drum and bass"];
export default function Share({ onShare, projet }) {
    const { user } = useContext(AuthContext);
    const desc = useRef();
    const [file, setFile] = useState(null), [genre, setGenre] = useState("Future bass"), [ville, setVille] = useState(false), [err, setErr] = useState("");
    const submit = (e) => {
        e.preventDefault();
        const texte = desc.current.value.trim();
        if (!texte && !file) { setErr("Write a few words or add a track first."); return; }
        onShare({ id: "n" + Date.now(), userId: "me", date: "just now", title: file ? file.name.replace(/\.[^.]+$/, "") : projet ? texte.slice(0, 60) : "", genre, seed: Date.now() % 13, desc: texte + (ville ? " (from " + user.city + ")" : ""), like: 0, comment: 0, votes: 0, need: genre, url: file ? URL.createObjectURL(file) : null });
        desc.current.value = ""; setFile(null); setErr("");
    };
    return (
        <form className="share" onSubmit={submit}>
            <div className="shareWrapper">
                <div className="shareTop">
                    <Avatar user={user} className="shareProfileImg" />
                    <input id="mind" placeholder={(projet ? "What's your project " : "What's in your mind ") + user.username + "?"} className="shareInput" ref={desc} aria-label="Write a post" />
                </div>
                <hr className="shareHR" />
                <div className="shareBottom">
                    <div className="shareOptions">
                        {!projet && <label className="shareOption"><PermMedia htmlColor="tomato" className="shareIcon" /><span className="shareOptionText">{file ? file.name.slice(0, 18) : "Audio"}</span><input type="file" accept="audio/*" onChange={(e) => setFile(e.target.files[0] || null)} /></label>}
                        <label className="shareOption"><Label htmlColor="blue" className="shareIcon" /><select id="genre" value={genre} onChange={(e) => setGenre(e.target.value)} aria-label="Genre">{GENRES.map((g) => <option key={g}>{g}</option>)}</select></label>
                        <button type="button" className={"shareOption" + (ville ? " on" : "")} aria-pressed={ville} onClick={() => setVille(!ville)}><Room htmlColor="green" className="shareIcon" /><span className="shareOptionText">Location</span></button>
                        <button type="button" className="shareOption" aria-label="Add a smile" onClick={() => { desc.current.value += " :)"; desc.current.focus(); }}><EmojiEmotions htmlColor="gold" className="shareIcon" /></button>
                    </div>
                    <button className="shareButton" type="submit">Share</button>
                </div>
                {err && <p className="shareErr" role="alert">{err}</p>}
            </div>
        </form>
    );
}
