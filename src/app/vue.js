// « app » (fil façon téléphone) ou « web » (la version d'origine). Sans choix, la largeur de l'écran décide.
import { lire, ecrire } from "../dummyData";
export const vueActuelle = () => lire("vue", null) || (matchMedia("(max-width:820px)").matches ? "app" : "web");
export const choisirVue = (v) => { ecrire("vue", v); location.hash = "feed"; dispatchEvent(new Event("sica-vue")); };
