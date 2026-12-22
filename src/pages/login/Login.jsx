import { useContext, useRef } from "react";
import { AuthContext, loginCall } from "../../context/AuthContext";
import "./login.css";

// Prototype : aucun mot de passe n'est demandé ni enregistré tant que l'API n'est pas branchée.
export default function Login() {
    const name = useRef();
    const { isFetching, dispatch } = useContext(AuthContext);
    const handleClick = (e) => { e.preventDefault(); loginCall({ username: name.current.value.trim() }, dispatch); };
    return (
        <div className="login">
            <div className="loginWrapper">
                <div className="loginLeft"><h1 className="loginLogo">Sica</h1><span className="loginDesc">Connect with the musical world on Sica</span></div>
                <div className="loginRight">
                    <form className="loginBox" onSubmit={handleClick}>
                        <input id="name" placeholder="Artist name" aria-label="Artist name" className="loginInput" ref={name} maxLength={24} />
                        <button className="loginButton" disabled={isFetching}>{isFetching ? "One second" : "Log In"}</button>
                        <span className="loginForgot">Demo: no password needed</span>
                        <button type="button" className="loginRegisterButton" onClick={() => { location.hash = "register"; }}>Create a new account</button>
                    </form>
                </div>
            </div>
        </div>
    );
}
