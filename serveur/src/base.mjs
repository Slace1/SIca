// La base SQLite : un seul fichier, pas de service à louer.
import { DatabaseSync } from "node:sqlite";
export function ouvrirBase(fichier) {
    const b = new DatabaseSync(fichier); b.exec(`PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 4000;
    CREATE TABLE IF NOT EXISTS comptes (id TEXT PRIMARY KEY, courriel TEXT UNIQUE NOT NULL, nom TEXT NOT NULL, mot TEXT DEFAULT '', ville TEXT DEFAULT '', sel BLOB NOT NULL, empreinte BLOB NOT NULL, cree INTEGER NOT NULL, suspendu TEXT);
    CREATE TABLE IF NOT EXISTS sessions (empreinte TEXT PRIMARY KEY, compte TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, expire INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sons (id TEXT PRIMARY KEY, sha TEXT NOT NULL, type TEXT NOT NULL, taille INTEGER NOT NULL, compte TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, cree INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS sons_bloques (sha TEXT PRIMARY KEY, dossier INTEGER, le INTEGER);
    CREATE TABLE IF NOT EXISTS morceaux (id TEXT PRIMARY KEY, auteur TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, parent TEXT REFERENCES morceaux(id) ON DELETE SET NULL, titre TEXT NOT NULL, description TEXT DEFAULT '', genre TEXT DEFAULT '', son TEXT REFERENCES sons(id) ON DELETE SET NULL, brouillon INTEGER DEFAULT 0, manque TEXT, couche TEXT, analyse TEXT, duree REAL NOT NULL, profondeur INTEGER DEFAULT 0, greffe INTEGER DEFAULT 0, cree INTEGER NOT NULL, retire TEXT);
    CREATE INDEX IF NOT EXISTS m_parent ON morceaux(parent); CREATE INDEX IF NOT EXISTS m_cree ON morceaux(cree);
    CREATE TABLE IF NOT EXISTS echos (id INTEGER PRIMARY KEY, morceau TEXT NOT NULL REFERENCES morceaux(id) ON DELETE CASCADE, auteur TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, seconde REAL NOT NULL, texte TEXT NOT NULL, cree INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS gardees (id INTEGER PRIMARY KEY, morceau TEXT NOT NULL REFERENCES morceaux(id) ON DELETE CASCADE, compte TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, seconde REAL NOT NULL, force REAL NOT NULL, cree INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS g_m ON gardees(morceau); CREATE INDEX IF NOT EXISTS e_m ON echos(morceau);
    CREATE TABLE IF NOT EXISTS contrats (morceau TEXT PRIMARY KEY REFERENCES morceaux(id) ON DELETE CASCADE, contenu TEXT NOT NULL, version INTEGER NOT NULL, modifie INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS accords (morceau TEXT NOT NULL REFERENCES contrats(morceau) ON DELETE CASCADE, compte TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, version INTEGER NOT NULL, le INTEGER NOT NULL, PRIMARY KEY (morceau, compte));
    CREATE TABLE IF NOT EXISTS duos (a TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, b TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, etat TEXT NOT NULL, par TEXT NOT NULL, modifie INTEGER NOT NULL, PRIMARY KEY (a, b));
    CREATE TABLE IF NOT EXISTS mots (id INTEGER PRIMARY KEY, de TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, a TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, texte TEXT NOT NULL, cree INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS blocages (compte TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, bloque TEXT NOT NULL REFERENCES comptes(id) ON DELETE CASCADE, PRIMARY KEY (compte, bloque));
    CREATE TABLE IF NOT EXISTS signalements (id INTEGER PRIMARY KEY, morceau TEXT NOT NULL, titre TEXT, auteur TEXT, motif TEXT NOT NULL, explication TEXT NOT NULL, contact TEXT, cree INTEGER NOT NULL, decision TEXT, raison TEXT, decide INTEGER, par TEXT);`); if (!b.prepare("PRAGMA table_info(morceaux)").all().some((c) => c.name === "externe")) b.exec("ALTER TABLE morceaux ADD COLUMN externe TEXT; ALTER TABLE morceaux ADD COLUMN externe_id TEXT;"); b.exec("CREATE INDEX IF NOT EXISTS m_externe ON morceaux(externe_id)"); return b;
}
