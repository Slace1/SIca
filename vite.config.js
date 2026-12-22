import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// Tout le site tient dans un seul fichier dist/index.html, facile à héberger gratuitement.
export default defineConfig({ plugins: [react(), viteSingleFile()], build: { chunkSizeWarningLimit: 2000 } });
