// « app » (l'onde, le ciel, les duos, les disques) ou « web » (la version d'origine). Sans choix : l'application.
import { lire, ecrire } from "../dummyData";
export const vueActuelle = () => lire("vue2", null) || "app";
export const choisirVue = (v) => { ecrire("vue2", v); location.hash = "feed"; dispatchEvent(new Event("sica-vue")); };
