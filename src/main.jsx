import { createRoot } from "react-dom/client"; import "@fontsource/kalam/latin-300.css"; import "@fontsource/kalam/latin-400.css"; import "@fontsource/kalam/latin-700.css"; import "./web/base.css"; import App from "./App.jsx"; import { langue } from "./textes/t.js";
document.documentElement.lang = langue(); createRoot(document.getElementById("root")).render(<App />);
