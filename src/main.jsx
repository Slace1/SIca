import React from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/kalam/300.css";
import "@fontsource/kalam/400.css";
import "@fontsource/kalam/700.css";
import "./style.css";
import { AuthProvider } from "./context/AuthContext";
import App from "./App";
import "./sica.css";

createRoot(document.getElementById("root")).render(<AuthProvider><App /></AuthProvider>);
