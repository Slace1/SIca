import { useContext, useRef } from "react";
import { AuthContext, loginCall } from "../../context/AuthContext";
import { ecrire } from "../../dummyData";
import "./register.css";

export default function Register() {
    const name = useRef(), genre = useRef();
    const { dispatch } = useContext(AuthContext);
    const handleClick = (e) => { e.preventDefault(); ecrire("genre", genre.current.value); location.hash = "feed"; loginCall({ username: name.current.value.trim() }, dispatch); };
    return (
        <div className="register">
            <div className="registerWrapper">
                <div className="registerLeft"><h1 className="registerLogo">Sica</h1><span className="registerDesc">Connect with the musical world on Sica</span></div>
                <div className="registerRight">
                    <form className="registerBox" onSubmit={handleClick}>
                        <input id="rname" placeholder="Artist name" aria-label="Artist name" required className="registerInput" ref={name} maxLength={24} />
                        <select id="rgenre" className="registerInput" ref={genre} aria-label="Favourite genre">{["Future bass", "House", "Techno", "Lo-fi", "Trap", "Ambient", "Drum and bass"].map((g) => <option key={g}>{g}</option>)}</select>
                        <button className="registerButton">Sign up</button>
                        <button type="button" className="registerRegisterButton" onClick={() => { location.hash = "login"; }}>Log into account</button>
                    </form>
                </div>
            </div>
        </div>
    );
}
