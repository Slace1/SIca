import { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Home, HomeOutlined, Search, AddBoxOutlined, SlowMotionVideo, Favorite, FavoriteBorder, ChatBubbleOutlineOutlined, SendOutlined, BookmarkBorder, Bookmark, PlayArrow, Pause, ArrowBack, Close, MusicNote, GridOn, ComputerOutlined } from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import { jouer, stop, suivre, position, duree } from "../audio";
import { Posts, Users, ProjectsData, Listes, Reponses, lire, ecrire, qui } from "../dummyData";
import Avatar from "../components/Avatar";
import Visuel from "../components/post/Visuel";
import { choisirVue } from "./vue";
import "./app.css";

const aller = (h) => { location.hash = h; };
let publies = []; // morceaux ajoutés pendant la session
const tousPosts = () => [...publies, ...Posts];

/* --- état partagé d'un morceau : lecture, artiste caché pendant 8 secondes, like, enregistrement --- */
function useMorceau(post) {
    const [joue, setJoue] = useState(false), [t, setT] = useState(0);
    const [like, setLike] = useState(lire("likes", []).includes(post.id)), [garde, setGarde] = useState(lire("saves", []).includes(post.id));
    const [connu, setConnu] = useState(post.userId === "me" || lire("connus", []).includes(post.id));
    const reveler = () => { setConnu(true); ecrire("connus", [...new Set([...lire("connus", []), post.id])]); };
    useEffect(() => suivre((id) => setJoue(id === post.id)), [post.id]);
    useEffect(() => { if (!joue) return; const i = setInterval(() => { const p = position(); setT(p); if (p > 8 && !connu) reveler(); }, 200); return () => clearInterval(i); }, [joue, connu]);
    const bascule = (k, v, set) => { const l = lire(k, []); ecrire(k, v ? l.filter((x) => x !== post.id) : [...l, post.id]); set(!v); };
    return { joue, t, d: duree(post), like, garde, connu, reveler, aimer: (oui) => { if (oui && like) return; bascule("likes", like, setLike); }, garder: () => bascule("saves", garde, setGarde) };
}
const Rond = ({ user, connu = true, t = 0, joue }) => (connu ? <Avatar user={user} className="ap-av" /> : <span className="ap-av ap-secret" style={{ "--p": Math.min(1, joue ? t / 8 : 0) }}>?</span>);

function Commentaires({ post, fermer }) {
    const [com, setCom] = useState(lire("com", {})[post.id] || []), txt = useRef(), d = useRef();
    useEffect(() => { d.current.showModal(); }, []);
    const envoyer = (e) => { e.preventDefault(); const v = txt.current.value.trim(); if (!v) return; const n = [...com, v]; setCom(n); ecrire("com", { ...lire("com", {}), [post.id]: n }); txt.current.value = ""; };
    return <dialog ref={d} className="ap-feuille" onClose={fermer} onClick={(e) => e.target === d.current && d.current.close()}><div className="ap-poignee" /><h2>Comments</h2>
        <div className="ap-coms">{com.length ? com.map((c, i) => <p key={i}><b>You</b> {c}</p>) : <p className="ap-doux">No comment yet. Say what you heard.</p>}</div>
        <form onSubmit={envoyer}><input ref={txt} placeholder="Add a comment" aria-label="Add a comment" /><button>Post</button></form></dialog>;
}
function Carte({ post }) {
    const m = useMorceau(post), u = qui(post.userId), [com, setCom] = useState(false), [coeur, setCoeur] = useState(0), tap = useRef(0), att = useRef();
    // un appui : écouter ; deux appuis : aimer
    const toucher = () => { const n = Date.now(); if (n - tap.current < 280) { clearTimeout(att.current); m.aimer(true); setCoeur((c) => c + 1); } else att.current = setTimeout(() => jouer(post), 285); tap.current = n; };
    return <article className={"ap-post" + (m.joue ? " joue" : "")} data-id={post.id}>
        <header><Rond user={u} connu={m.connu} t={m.t} joue={m.joue} />{m.connu ? <a href={"#u-" + post.userId}><b>{u.username}</b><span>{post.genre}</span></a> : <button onClick={m.reveler}><b>Hidden artist</b><span>{m.joue ? "Revealed in " + Math.max(0, Math.ceil(8 - m.t)) + " s" : "Listen first, or tap to reveal"}</span></button>}<time>{post.date}</time></header>
        <div className="ap-media" onClick={toucher}><Visuel seed={post.seed} actif={m.joue} /><div className="ap-titre"><MusicNote /><b>{post.title}</b></div>
            <button className="ap-play" onClick={(e) => { e.stopPropagation(); jouer(post); }} aria-label={(m.joue ? "Pause " : "Play ") + post.title}>{m.joue ? <Pause /> : <PlayArrow />}</button>{coeur > 0 && <Favorite key={coeur} className="ap-coeur" />}<i className="ap-barre"><u style={{ transform: `scaleX(${m.joue && m.d ? m.t / m.d : 0})` }} /></i></div>
        <div className="ap-actions"><button className={m.like ? "on" : ""} aria-pressed={m.like} aria-label="Like" onClick={() => m.aimer()}>{m.like ? <Favorite /> : <FavoriteBorder />}</button><button aria-label="Comment" onClick={() => setCom(true)}><ChatBubbleOutlineOutlined /></button><button aria-label="Send a message to the artist" onClick={() => aller("dm-" + post.userId)}><SendOutlined /></button><button className="fin" aria-pressed={m.garde} aria-label="Save" onClick={m.garder}>{m.garde ? <Bookmark /> : <BookmarkBorder />}</button></div>
        <p className="ap-aime"><b>{post.like + (m.like ? 1 : 0)} likes</b></p>{post.desc && <p><b>{m.connu ? u.username : "Hidden artist"}</b> {post.desc}</p>}<button className="ap-doux" onClick={() => setCom(true)}>View all {post.comment + (lire("com", {})[post.id] || []).length} comments</button>{com && <Commentaires post={post} fermer={() => setCom(false)} />}</article>;
}
function Accueil() {
    const likes = lire("likes", []), ref = useRef(), [tours, setTours] = useState(1);
    const ordre = useMemo(() => { const p = {}; tousPosts().forEach((x) => { if (likes.includes(x.id)) p[x.genre] = (p[x.genre] || 0) + 1; }); return [...publies, ...[...Posts].sort((a, b) => (p[b.genre] || 0) - (p[a.genre] || 0))]; }, []);
    const posts = Array.from({ length: tours }, (_, t) => ordre.map((p) => (t ? { ...p, id: p.id + "-" + t, seed: p.seed + t } : p))).flat();
    useEffect(() => { const o = new IntersectionObserver(([e]) => e.isIntersecting && setTours((t) => Math.min(12, t + 1)), { rootMargin: "900px" }); o.observe(ref.current); return () => o.disconnect(); }, []);
    return <><header className="ap-haut"><h1>Sica</h1><button aria-label="Switch to the web version" title="Web version" onClick={() => choisirVue("web")}><ComputerOutlined /></button><button aria-label="Messages" onClick={() => aller("dm")}><SendOutlined /></button></header>
        <nav className="ap-stories" aria-label="Artists of the day"><button onClick={() => aller("new")}><span className="ap-moi">+</span>Your track</button>{Users.map((u, i) => <button key={u.id} onClick={() => aller("clips-" + (Posts.find((p) => p.userId === u.id)?.id || "p1"))}><span className={"ap-anneau" + (lire("vus", []).includes(u.id) ? " vu" : "")}><Avatar user={u} className="ap-av" /></span>{u.username}</button>)}</nav>
        {posts.map((p) => <Carte key={p.id} post={p} />)}<div ref={ref} /></>;
}
/* --- Clips : un morceau par écran, le son suit le défilement --- */
function Clip({ post, lance }) {
    const m = useMorceau(post), u = qui(post.userId), [com, setCom] = useState(false);
    return <section className="ap-clip" data-id={post.id}><Visuel seed={post.seed} actif={m.joue} /><button className="ap-clipfond" onClick={() => { lance.current = !m.joue; jouer(post); }} aria-label={(m.joue ? "Pause " : "Play ") + post.title}>{!m.joue && <PlayArrow />}</button>
        <div className="ap-clipbas"><div className="ap-qui"><Rond user={u} connu={m.connu} t={m.t} joue={m.joue} />{m.connu ? <a href={"#u-" + post.userId}><b>{u.username}</b></a> : <button onClick={m.reveler}><b>{m.joue ? "Artist in " + Math.max(0, Math.ceil(8 - m.t)) + " s" : "Hidden artist"}</b></button>}</div><h2>{post.title}</h2><p>{post.desc}</p><span className="ap-genre">{post.genre}</span></div>
        <div className="ap-clipact"><button className={m.like ? "on" : ""} aria-pressed={m.like} aria-label="Like" onClick={() => m.aimer()}>{m.like ? <Favorite /> : <FavoriteBorder />}<span>{post.like + (m.like ? 1 : 0)}</span></button><button aria-label="Comment" onClick={() => setCom(true)}><ChatBubbleOutlineOutlined /><span>{post.comment}</span></button><button aria-label="Send a message to the artist" onClick={() => aller("dm-" + post.userId)}><SendOutlined /></button><button aria-pressed={m.garde} aria-label="Save" onClick={m.garder}>{m.garde ? <Bookmark /> : <BookmarkBorder />}</button></div>
        <i className="ap-barre"><u style={{ transform: `scaleX(${m.joue && m.d ? m.t / m.d : 0})` }} /></i>{com && <Commentaires post={post} fermer={() => setCom(false)} />}</section>;
}
function Clips({ debut }) {
    const ref = useRef(), lance = useRef(true), posts = useMemo(() => { const l = tousPosts(), i = Math.max(0, l.findIndex((p) => p.id === debut)); return [...l.slice(i), ...l.slice(0, i)]; }, [debut]);
    useEffect(() => { const e = ref.current; let vu = null; const o = new IntersectionObserver((L) => L.forEach((x) => { if (x.isIntersecting && x.target.dataset.id !== vu) { vu = x.target.dataset.id; const p = posts.find((q) => q.id === vu); ecrire("vus", [...new Set([...lire("vus", []), p.userId])]); if (lance.current) { stop(); jouer(p); } } }), { root: e, threshold: .6 }); e.querySelectorAll(".ap-clip").forEach((c) => o.observe(c)); return () => o.disconnect(); }, [posts]);
    return <div className="ap-clips" ref={ref}>{posts.map((p) => <Clip key={p.id} post={p} lance={lance} />)}</div>;
}
const Vignette = ({ p }) => <button className="ap-vig" onClick={() => aller("clips-" + p.id)} aria-label={"Listen to " + p.title}><Visuel seed={p.seed} actif={false} /><span>{p.title}</span></button>;
function Explorer() {
    const [q, setQ] = useState(""), [g, setG] = useState(null), genres = [...new Set(Posts.map((p) => p.genre))], s = q.trim().toLowerCase();
    const res = tousPosts().filter((p) => (!g || p.genre === g) && (p.title + p.genre).toLowerCase().includes(s)), gens = s ? Users.filter((u) => u.username.toLowerCase().includes(s)) : [];
    return <><label className="ap-cherche"><Search /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Track, genre or artist" aria-label="Search" /></label><div className="ap-puces">{genres.map((x) => <button key={x} aria-pressed={g === x} onClick={() => setG(g === x ? null : x)}>{x}</button>)}</div>
        {gens.map((u) => <a key={u.id} className="ap-ligne" href={"#u-" + u.id}><Avatar user={u} className="ap-av" /><span><b>{u.username}</b>{u.desc}</span></a>)}<div className="ap-grille">{res.map((p) => <Vignette key={p.id} p={p} />)}</div>{!res.length && !gens.length && <p className="ap-vide">Nothing found for "{q}".</p>}
        {!s && !g && <><h2 className="ap-h2">Projects looking for you</h2>{ProjectsData.map((p) => <div key={p.id} className="ap-ligne"><Avatar user={qui(p.userId)} className="ap-av" /><span><b>{p.title}</b>{p.need}, {qui(p.userId).username}</span><button className="ap-bt" onClick={() => aller("dm-" + p.userId)}>Help</button></div>)}<h2 className="ap-h2">Events</h2>{Listes.events.items.map(([t, d, w]) => <div key={t} className="ap-ligne"><span><b>{t}</b>{w}</span></div>)}</>}</>;
}
function Profil({ id }) {
    const u = qui(id), { dispatch } = useContext(AuthContext), l = tousPosts().filter((p) => String(p.userId) === String(id)), saves = lire("saves", []), [onglet, setOnglet] = useState(0), [suivi, setSuivi] = useState(lire("follow", []).includes(u.id)), moi = id === "me", vus = onglet ? tousPosts().filter((p) => saves.includes(p.id)) : l;
    return <><header className="ap-haut">{!moi && <button aria-label="Back" onClick={() => history.back()}><ArrowBack /></button>}<h1 className="p">{u.username}</h1></header>
        <div className="ap-profil"><span className="ap-anneau g"><Avatar user={u} className="ap-av" /></span><dl><div><dd>{l.length}</dd><dt>tracks</dt></div><div><dd>{moi ? 128 : 90 + u.id * 173 + (suivi ? 1 : 0)}</dd><dt>followers</dt></div><div><dd>{moi ? 74 : 40 + u.id * 21}</dd><dt>following</dt></div></dl></div>
        <p className="ap-bio"><b>{u.desc}</b>{u.city}, {u.from}</p>
        <div className="ap-deux">{moi ? <><button className="ap-bt plein" onClick={() => aller("new")}>Share a track</button><button className="ap-bt" onClick={() => dispatch({ type: "LOGOUT" })}>Log out</button></> : <><button className={"ap-bt" + (suivi ? "" : " plein")} aria-pressed={suivi} onClick={() => { const s = lire("follow", []); ecrire("follow", suivi ? s.filter((x) => x !== u.id) : [...s, u.id]); setSuivi(!suivi); }}>{suivi ? "Following" : "Follow"}</button><button className="ap-bt" onClick={() => aller("dm-" + id)}>Message</button></>}</div>
        <div className="ap-onglets"><button aria-pressed={!onglet} aria-label="Tracks" onClick={() => setOnglet(0)}><GridOn /></button>{moi && <button aria-pressed={!!onglet} aria-label="Saved" onClick={() => setOnglet(1)}><BookmarkBorder /></button>}</div><div className="ap-grille">{vus.map((p) => <Vignette key={p.id} p={p} />)}</div>{!vus.length && <p className="ap-vide">{onglet ? "Tracks you save appear here." : "No track yet. Share the first one."}</p>}</>;
}
function Nouveau() {
    const f = useRef(), [url, setUrl] = useState(null), [nom, setNom] = useState(""), [g, setG] = useState("House"), [seed] = useState(() => 20 + Math.floor(Math.random() * 60));
    const envoyer = (e) => { e.preventDefault(); const t = nom.trim(); if (!t) return; publies = [{ id: "n" + Date.now(), userId: "me", date: "now", title: t, genre: g, seed, desc: e.target.d.value.trim(), like: 0, comment: 0, ...(url ? { url } : {}) }, ...publies]; aller("feed"); };
    return <><header className="ap-haut"><button aria-label="Cancel" onClick={() => history.back()}><Close /></button><h1 className="p">New track</h1></header><form className="ap-nouveau" onSubmit={envoyer}><div className="ap-media"><Visuel seed={seed} actif={false} /><div className="ap-titre"><MusicNote /><b>{nom || "Your title"}</b></div></div><button type="button" className="ap-bt" onClick={() => f.current.click()}>{url ? "Audio file added" : "Choose an audio file"}</button><input ref={f} type="file" accept="audio/*" hidden onChange={(e) => { const x = e.target.files[0]; if (x) { setUrl(URL.createObjectURL(x)); if (!nom) setNom(x.name.replace(/\.[^.]+$/, "")); } }} />
        <input value={nom} onChange={(e) => setNom(e.target.value)} placeholder="Title" aria-label="Title" maxLength={40} required /><input name="d" placeholder="Say something about it" aria-label="Description" maxLength={140} /><div className="ap-puces">{["House", "Techno", "Lo-fi", "Future bass", "Trap", "Ambient", "Drum and bass"].map((x) => <button type="button" key={x} aria-pressed={g === x} onClick={() => setG(x)}>{x}</button>)}</div><button className="ap-bt plein">Share</button><p className="ap-doux">Demo: the track stays on this screen until you reload the page.</p></form></>;
}
function Messages({ id }) {
    const [conv, setConv] = useState(lire("conv", {})), txt = useRef(), fin = useRef(), u = id && qui(id), l = (id && conv[id]) || [];
    useEffect(() => { fin.current?.scrollIntoView({ block: "end" }); }, [conv, id]);
    const maj = (n) => { const c = { ...lire("conv", {}), [id]: n }; ecrire("conv", c); setConv(c); };
    const envoyer = (e) => { e.preventDefault(); const v = txt.current.value.trim(); if (!v) return; const n = [...l, [1, v]]; maj(n); txt.current.value = ""; setTimeout(() => maj([...n, [0, Reponses[n.length % Reponses.length]]]), 1300); };
    if (!id) return <><header className="ap-haut"><button aria-label="Back" onClick={() => aller("feed")}><ArrowBack /></button><h1 className="p">Messages</h1></header>{Users.map((x) => <a key={x.id} className="ap-ligne" href={"#dm-" + x.id}><Avatar user={x} className="ap-av" /><span><b>{x.username}</b>{(conv[x.id] || []).at(-1)?.[1] || x.desc}</span></a>)}</>;
    return <div className="ap-chat"><header className="ap-haut"><button aria-label="Back" onClick={() => history.back()}><ArrowBack /></button><Avatar user={u} className="ap-av" /><h1 className="p">{u.username}</h1></header><div className="ap-bulles">{l.map(([o, x], i) => <p key={i} className={o ? "own" : ""}>{x}</p>)}<div ref={fin} /></div><form onSubmit={envoyer}><input ref={txt} placeholder="Message" aria-label="Message" /><button>Send</button></form></div>;
}
const TABS = [["feed", "Home", HomeOutlined, Home], ["search", "Search", Search, Search], ["new", "New track", AddBoxOutlined, AddBoxOutlined], ["clips", "Clips", SlowMotionVideo, SlowMotionVideo]];
export default function AppMobile({ page }) {
    const { user } = useContext(AuthContext), [nom, id] = page.split(/-(.*)/s), sc = useRef();
    useEffect(() => { sc.current?.scrollTo(0, 0); return stop; }, [page]);
    const p = { feed: <Accueil />, search: <Explorer />, clips: <Clips debut={id} />, new: <Nouveau />, dm: <Messages id={id} key={id} />, u: <Profil id={id || "me"} key={id} />, profile: <Profil id={id || "me"} key={id} /> }[nom] || <Accueil />, sombre = nom === "clips";
    return <div className={"ap" + (sombre ? " sombre" : "")}><main ref={sc}>{p}</main><nav className="ap-tabs">{TABS.map(([h, t, I, J]) => <a key={h} href={"#" + h} aria-label={t} aria-current={nom === h ? "page" : undefined}>{nom === h ? <J /> : <I />}</a>)}<a href="#u-me" aria-label="Your profile" aria-current={page === "u-me" ? "page" : undefined}><Avatar user={user} className="ap-av" /></a></nav></div>;
}
