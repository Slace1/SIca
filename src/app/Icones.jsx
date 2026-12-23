// Dessins au trait, épais et ronds comme l'écriture de SICA.
const D = {
    micro: "M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11.5c0 7 12 7 12 0M12 17v3.5",
    veillee: "M4 19c0-4 5-4 5-8M20 19c0-4-5-4-5-8M9 6.5a1.6 1.6 0 1 0 .1 0M15 6.5a1.6 1.6 0 1 0 .1 0M8.5 20h7",
    menu: "M5 7.5c3-1.6 6 1.6 14 0M5 12.5c3-1.6 6 1.6 14 0M5 17.5c3-1.6 6 1.6 14 0",
    partage: "M12 15V4M8 7.5 12 4l4 3.5M6 12v7.5h12V12", arbre: "M12 21V9M12 15c-5 0-6-3-6-6M12 12c4 0 6-2 6-6M12 9V4", retour: "M14.5 5.5 8 12l6.5 6.5", croix: "M6.5 6.5l11 11M17.5 6.5l-11 11", joue: "M8 5.5v13l11-6.5z", pause: "M8.5 6v12M15.5 6v12",
};
export default function Icone({ n, t = 24 }) { return <svg width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={D[n]} /></svg>; }
