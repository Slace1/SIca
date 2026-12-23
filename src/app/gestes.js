// Petites aides partagées par les écrans.
import { gamme } from "../son/analyse.js";
export const gammeChant = (m, i) => { const G = gamme(m.cle); return 72 + ((m.cle.tonique + 5) % 12) - 5 + G[[0, 2, 4, 0, 2, 4, 0][i] ?? 0] + (i > 2 ? 12 : 0) + (i > 5 ? 12 : 0); };
export const partager = async (titre, url) => { try { if (navigator.share && matchMedia("(pointer:coarse)").matches) { await navigator.share({ title: titre, url }); return "partage"; } await navigator.clipboard.writeText(url); return "copie"; } catch { return "non"; } };
export const telecharger = async (blob, nom) => { try { const d = await window.claude?.use?.("downloads"); if (d) { await d.save({ filename: nom, data: blob }); return; } } catch { return; } const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
export const nomFichier = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "").toLowerCase();
