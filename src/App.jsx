import { useContext, useEffect, useState } from "react";
import { AuthContext } from "./context/AuthContext";
import { stop } from "./audio";
import Login from "./pages/login/Login";
import Register from "./pages/register/Register";
import Home from "./pages/home/Home";
import Profile from "./pages/profile/Profile";
import Messenger from "./pages/messenger/Messenger";
import Projects from "./pages/projects/Projects";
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
    if (!user) return page === "register" ? <Register /> : <Login />;
    if (page.startsWith("profile")) return <Profile id={page.split("-")[1] || "me"} />;
    if (page === "messenger") return <Messenger />;
    if (page === "projects") return <Projects />;
    if (["groups", "questions", "events", "courses"].includes(page)) return <Liste page={page} />;
    return <Home />;
}
