import { useEffect, useRef, useState } from "react";
import { MoreVert, Favorite, FavoriteBorder, PlayArrow, Pause } from "@mui/icons-material";
import { jouer, suivre, position, duree } from "../../audio";
import { lire, ecrire, qui } from "../../dummyData";
import Avatar from "../Avatar";
import Visuel from "./Visuel";
import "./post.css";

const mmss = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");
export default function Post({ post, cache }) {
    const user = qui(post.userId);
    const [like, setLike] = useState(lire("likes", []).includes(post.id)), [joue, setJoue] = useState(false), [t, setT] = useState(0), [menu, setMenu] = useState(false);
    const [ouvert, setOuvert] = useState(false), [com, setCom] = useState(lire("com", {})[post.id] || []), txt = useRef();
    // Anonymat de l'artiste et priorité au son : le nom apparaît après 8 secondes d'écoute.
    const [connu, setConnu] = useState(!cache || lire("connus", []).includes(post.id));
    const reveler = () => { setConnu(true); ecrire("connus", [...new Set([...lire("connus", []), post.id])]); };
    useEffect(() => suivre((id) => setJoue(id === post.id)), [post.id]);
    useEffect(() => { if (!joue) return; const i = setInterval(() => { const p = position(); setT(p); if (p > 8 && !connu) reveler(); }, 250); return () => clearInterval(i); }, [joue, connu]);
    const likeHandler = () => { const l = lire("likes", []); ecrire("likes", like ? l.filter((x) => x !== post.id) : [...l, post.id]); setLike(!like); };
    const envoyer = (e) => { e.preventDefault(); const v = txt.current.value.trim(); if (!v) return; const n = [...com, v]; setCom(n); ecrire("com", { ...lire("com", {}), [post.id]: n }); txt.current.value = ""; };
    const son = post.title || post.url, d = duree(post);
    return (
        <article className={"post" + (son ? " postSon" : "") + (joue ? " joue" : "")} data-id={post.id}>
            <div className="postWrapper">
                <div className="postTop">
                    <div className="postTopLeft">
                        {connu ? <a href={"#profile-" + post.userId} className="postTopLeft"><Avatar user={user} className="postProfileImg" /><span className="postUsername">{user.username}</span></a>
                            : <><span className="postProfileImg inconnu">?</span><button className="postUsername postReveal" onClick={reveler}>Hidden artist, reveal</button></>}
                        <span className="postDate">{post.date}</span>
                    </div>
                    <div className="postTopRight"><button className="rond" aria-label="More" aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreVert /></button>
                        {menu && <div className="postMenu"><a href={"#profile-" + post.userId}>See the profile</a><button onClick={() => { ecrire("conv", { ...lire("conv", {}), [post.userId]: lire("conv", {})[post.userId] || [] }); location.hash = "messenger"; }}>Send a message</button></div>}</div>
                </div>
                {post.desc && <div className="postCenter"><span className="postText">{post.desc}</span></div>}
                {son && <div className="postScene"><Visuel seed={post.seed} actif={joue} />
                    <button className="postPlay" onClick={() => jouer(post)} aria-label={(joue ? "Pause " : "Play ") + post.title}>{joue ? <Pause /> : <PlayArrow />}</button>
                    <div className="postTitre"><b>{post.title}</b><span>{post.genre}</span></div>
                    <div className="postBarre"><span>{mmss(joue ? t : 0)}</span><i><u style={{ width: joue && d ? (t / d) * 100 + "%" : 0 }} /></i><span>{d ? mmss(d) : ""}</span></div></div>}
                <div className="postBottom">
                    <div className="postBottomLeft"><button className={"rond like" + (like ? " on" : "")} aria-pressed={like} aria-label="Like" onClick={likeHandler}>{like ? <Favorite /> : <FavoriteBorder />}</button><span className="postLikeCounter">{post.like + (like ? 1 : 0)} people liked it</span></div>
                    <button className="postCommentText" aria-expanded={ouvert} onClick={() => setOuvert(!ouvert)}>{post.comment + com.length} comments</button>
                </div>
                {ouvert && <div className="postCom">{com.map((c, i) => <p key={i}><b>You</b> {c}</p>)}<form onSubmit={envoyer}><input ref={txt} aria-label="Write a comment" placeholder="Write a comment" /><button className="shareButton">Send</button></form></div>}
            </div>
        </article>
    );
}
