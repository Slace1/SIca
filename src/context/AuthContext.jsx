import { createContext, useEffect, useReducer } from "react";
import AuthReducer from "./AuthReducer";
import { ME, lire, ecrire } from "../dummyData";

// Mêmes états que la version 2022 : LOGIN_START, LOGIN_SUCCESS, LOGIN_FAILURE.
const INITIAL_STATE = { user: lire("user", null), isFetching: false, error: false };
export const AuthContext = createContext(INITIAL_STATE);

export const AuthProvider = ({ children }) => {
    const [state, dispatch] = useReducer(AuthReducer, INITIAL_STATE);
    useEffect(() => ecrire("user", state.user), [state.user]);
    return <AuthContext.Provider value={{ ...state, dispatch }}>{children}</AuthContext.Provider>;
};

// À remplacer par axios.post("auth/login") quand l'API sera de retour dans le dépôt.
export const loginCall = async ({ username }, dispatch) => {
    dispatch({ type: "LOGIN_START" });
    await new Promise((r) => setTimeout(r, 450));
    dispatch({ type: "LOGIN_SUCCESS", payload: { ...ME, username: username || ME.username } });
};
