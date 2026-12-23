// Tout ce que SICA garde sur l'appareil : petits réglages dans localStorage, morceaux et sons dans IndexedDB.
// Si le navigateur refuse (navigation privée, page intégrée), on garde en mémoire le temps de la visite.
const P = "sica3-", mem = {};
export const lire = (k, d) => { try { const v = localStorage.getItem(P + k); return v == null ? mem[k] ?? d : JSON.parse(v); } catch { return mem[k] ?? d; } };
export const ecrire = (k, v) => { mem[k] = v; try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* gardé en mémoire */ } };
let base; const secours = { morceaux: new Map(), sons: new Map() }; export let durable = true;
const ouvrir = () => (base ||= new Promise((ok) => { try { const r = indexedDB.open("sica3", 1); r.onupgradeneeded = () => { r.result.createObjectStore("morceaux"); r.result.createObjectStore("sons"); }; r.onsuccess = () => ok(r.result); r.onerror = () => { durable = false; ok(null); }; } catch { durable = false; ok(null); } }));
const faire = async (table, mode, f, sec) => { const b = await ouvrir(); if (!b) return sec(secours[table]); return new Promise((ok, non) => { const t = b.transaction(table, mode), r = f(t.objectStore(table)); t.oncomplete = () => ok(r?.result); t.onerror = () => non(t.error); }); };
export const garder = (table, cle, v) => faire(table, "readwrite", (s) => s.put(v, cle), (m) => m.set(cle, v));
export const prendre = (table, cle) => faire(table, "readonly", (s) => s.get(cle), (m) => m.get(cle));
export const oublier = (table, cle) => faire(table, "readwrite", (s) => s.delete(cle), (m) => m.delete(cle));
export const tous = (table) => faire(table, "readonly", (s) => s.getAll(), (m) => [...m.values()]);
export const toutEffacer = async () => { for (const k of Object.keys(mem)) delete mem[k]; try { Object.keys(localStorage).filter((k) => k.startsWith(P)).forEach((k) => localStorage.removeItem(k)); } catch { /* rien */ } for (const t of ["morceaux", "sons"]) await faire(t, "readwrite", (s) => s.clear(), (m) => m.clear()); };
// abonnés : les écrans se redessinent quand les données changent
const ab = new Set(); export const surveiller = (f) => { ab.add(f); return () => ab.delete(f); }; export const prevenir = () => ab.forEach((f) => f());
