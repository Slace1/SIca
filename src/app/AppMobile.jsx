// SICA, vue application. Quatre lieux : le courant, le ciel, les duos, le disque.
import Courant from "./Courant"; import Ciel from "./Ciel"; import Duo, { Duos } from "./Duo"; import Disque from "./Disque"; import Depot from "./Depot"; import { choisirVue } from "./vue"; import "./app.css";
const LIEUX = [["feed", "Stream"], ["search", "Sky"], ["messenger", "Duets"], ["profile", "Disc"]];
export default function AppMobile({ page }) {
    const [k, id] = page.split("-"), lieu = k === "search" ? "search" : k === "messenger" || k === "dm" || k === "projects" ? "messenger" : k === "u" || k === "profile" || k === "new" ? "profile" : "feed";
    return <div className="sa"><a className="sa-l" href="#feed">SICA</a><button className="sa-w" onClick={() => choisirVue("web")}>Web version</button>
        <main>{lieu === "search" ? <Ciel /> : k === "dm" ? <Duo key={id} id={id} /> : lieu === "messenger" ? <Duos /> : k === "new" ? <Depot /> : lieu === "profile" ? <Disque key={id || "me"} id={k === "u" ? id : id || "me"} /> : <Courant />}</main>
        <nav aria-label="Main">{LIEUX.map(([h, t]) => <a key={h} href={"#" + h} aria-current={lieu === h ? "page" : undefined}>{t}</a>)}</nav></div>;
}
