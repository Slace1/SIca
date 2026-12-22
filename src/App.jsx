import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import { stop } from "./audio";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import Messenger from "./pages/messenger/Messenger";
import Projects from "./pages/projects/Projects";
import AppMobile from "./app/AppMobile";
import { vueActuelle, choisirVue } from "./app/vue";
import Liste from "./pages/liste/Liste";

// Navigation par ancre (#feed, #projects...) : aucune configuration serveur nécessaire.
export default function App() {
    const { user } = useContext(AuthContext);
    const [page, setPage] = useState(location.hash.slice(1) || "feed");
    useEffect(() => {
        const f = () => { stop(); setPage(location.hash.slice(1) || "feed"); };
        addEventListener("hashchange", f);
        return () => removeEventListener("hashchange", f);
    }, []);
    const [vue, setVue] = useState(vueActuelle());
    useEffect(() => { const f = () => { stop(); setVue(vueActuelle()); }, m = matchMedia("(max-width:820px)"); addEventListener("sica-vue", f); m.addEventListener("change", f); return () => { removeEventListener("sica-vue", f); m.removeEventListener("change", f); }; }, []);
    if (!user) return page === "register" ? <Register /> : <Login />;
    if (vue === "app") return <AppMobile page={page} />;
    const web = (p) => <>{p}<button className="vueApp" onClick={() => choisirVue("app")}>App view</button></>;
    if (page.startsWith("profile")) return web(<Profile id={page.split("-")[1] || "me"} />);
    if (page === "messenger") return web(<Messenger />);
    if (page === "projects") return web(<Projects />);
    if (["groups", "questions", "events", "courses"].includes(page)) return web(<Liste page={page} />);
    return web(<Home />);
}
