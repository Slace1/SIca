// Les textes sont écrits en français. L'anglais vit dans en.js : t("Maintenir") donne "Hold" si la langue est l'anglais.
import { lire, ecrire } from "../donnees/stockage.js"; import EN from "./en.js";
export const langue = () => lire("langue", "fr"); export const choisirLangue = (l) => { ecrire("langue", l); document.documentElement.lang = l; dispatchEvent(new Event("sica-langue")); };
export const t = (s, v) => { let r = langue() === "en" ? EN[s] ?? s : s; if (v) for (const k in v) r = r.replaceAll(`{${k}}`, v[k]); return r; };
