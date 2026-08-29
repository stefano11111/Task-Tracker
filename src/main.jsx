// src/main.jsx
// -----------------------------------------------------------------------------
// Punto di ingresso dell'applicazione React.
// Questo file fa una cosa sola: prende il componente principale <App /> e lo
// "monta" dentro il <div id="root"> che abbiamo scritto in index.html.
// -----------------------------------------------------------------------------

import React from "react";
import ReactDOM from "react-dom/client";

import App from "./App.jsx"; // Il nostro componente principale
import "./index.css"; // Gli stili globali dell'applicazione

// 1. Troviamo il contenitore nella pagina HTML.
// 2. Creiamo la "radice" di React dentro quel contenitore.
// 3. Disegniamo <App /> al suo interno.
ReactDOM.createRoot(document.getElementById("root")).render(
  // <React.StrictMode> è un aiuto per lo sviluppo: segnala in console eventuali
  // problemi o pratiche sconsigliate. Non appare nel sito e non rallenta la
  // versione finale pubblicata.
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
