// Outils audio communs aux essais (sans navigateur).
import path from "node:path"; import { fileURLToPath } from "node:url";
export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// WAV 16 bits, mono ou stéréo
export function wav(canaux, sr) { const c = canaux.length, n = canaux[0].length, b = Buffer.alloc(44 + n * c * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + n * c * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(sr, 24); b.writeUInt32LE(sr * c * 2, 28); b.writeUInt16LE(c * 2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(n * c * 2, 40); let o = 44; for (let i = 0; i < n; i++) for (const x of canaux) { b.writeInt16LE(Math.max(-1, Math.min(1, x[i])) * 32767 | 0, o); o += 2; } return b; }
