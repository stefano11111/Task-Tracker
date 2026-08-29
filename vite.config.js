// vite.config.js
// -----------------------------------------------------------------------------
// File di configurazione di Vite, lo strumento che avvia il server di sviluppo
// e crea la versione ottimizzata del sito (la "build") da pubblicare.
// -----------------------------------------------------------------------------

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `defineConfig` è solo una funzione di comodo: non fa nulla di speciale,
// ma dà a Vite (e all'editor) i suggerimenti sui tipi mentre scrivi.
export default defineConfig({
  // I "plugin" aggiungono funzionalità a Vite.
  // Questo abilita il supporto a React (JSX, hot-reload dei componenti, ecc.).
  plugins: [react()],

  // `base` è il percorso da cui il sito verrà servito online.
  // "./" significa "percorsi relativi": funziona sia in locale sia su
  // GitHub Pages senza doverci scrivere il nome del repository.
  //
  // NOTA per il futuro: quando aggiungerai il routing tra più pagine
  // (es. react-router), potresti dover impostare qui il percorso assoluto,
  // cioè "/nome-del-tuo-repository/". Per ora "./" va benissimo.
  base: "./",
});
