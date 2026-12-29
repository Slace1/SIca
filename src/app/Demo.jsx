// La démo guidée : une carte par étape, qui ouvre elle-même le bon écran. On l'ouvre par « #demo » ou depuis les réglages.
import { useEffect, useState } from "react"; import { t } from "../textes/t.js"; import { ecrire } from "../donnees/stockage.js"; import { aller } from "../donnees/catalogue.js";
const E = [["courant", "SICA, en neuf étapes", "Tu fais défiler du son, pas des images. Appuie sur Plonger. Le nom de l'artiste se dévoile en huit secondes d'écoute : la musique passe avant la signature."],
["courant", "Glisse vers le haut", "Le morceau suivant entre en rythme, sans blanc, comme dans un mix. Glisse sur le côté pour plus calme ou plus vif."],
["courant", "Attends le drop", "Garde le doigt sur Maintenir pendant qu'il tombe. SICA retient la seconde exacte. Avec du monde, on verra où chacun a appuyé."],
["ciel", "Trouver sans taper", "Chaque point est un morceau. Promène ton oreille : on entend ceux d'à côté, à leur place dans l'espace."],
["arbre-p7", "Un morceau devient un arbre", "Quelqu'un a posé une voix, un autre un piano, un troisième est parti ailleurs. Chaque branche part de sa seconde."],
["greffer", "Ajouter sa couche", "Voix, clavier ou fichier, posé sur le morceau à cette seconde, dans sa tonalité et son tempo."],
["duos", "Composer à deux", "Une boucle de seize temps que l'on se renvoie, à la place des messages."],
["contrat-g2", "Qui a fait quoi", "SICA propose un partage d'après le temps joué par chacun. Rien n'est validé tant que tout le monde n'a pas dit oui."],
["courant", "Et maintenant ?", "Les artistes de l'arbre, des duos et du partage sont inventés. La musique du courant est vraie et vient d'Audius. Que garde-t-on de la première SICA ? Par quoi commence-t-on ?"]];
export default function Demo({ page }) {
    const [n, setN] = useState(-1), [petit, setPetit] = useState(false), va = (i) => { setN(i); setPetit(false); if (i >= 0) aller(E[i][0]); };
    useEffect(() => { if (page === "demo") { ecrire("visite", true); va(0); } }, [page]); if (n < 0) return null;
    if (petit || (page !== E[n][0] && page !== "demo")) return <button className="demo petit" onClick={() => va(n)}>{t("Démo")} {n + 1}/{E.length}</button>;
    return <div className={"demo" + (E[n][0] === "courant" ? " haut" : "")} role="status"><button className="demo-x" onClick={() => setPetit(true)} aria-label={t("Réduire")}>–</button><p><b>{t(E[n][1])}</b>{t(E[n][2])}</p><div><i>{n + 1}/{E.length}</i>{n > 0 && <button className="n" onClick={() => va(n - 1)}>{t("Retour")}</button>}{n < E.length - 1 ? <><button className="n" onClick={() => va(-1)}>{t("Quitter")}</button><button data-v="suite" onClick={() => va(n + 1)}>{t("Suite")}</button></> : <button onClick={() => va(-1)}>{t("Terminer")}</button>}</div></div>;
}
