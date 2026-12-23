// « app » (l'onde, le ciel, l'atelier, le disque) ou « web » (la version bleue et rose de 2022, gardée telle quelle).
import { lire, ecrire } from "./donnees/stockage.js"; export const vueActuelle = () => lire("vue", "app"); export const choisirVue = (v) => { ecrire("vue", v); location.hash = v === "web" ? "feed" : "courant"; dispatchEvent(new Event("sica-vue")); };
