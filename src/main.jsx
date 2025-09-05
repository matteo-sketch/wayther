/**
 * @file src/main.jsx
 * @description Punto di ingresso principale dell'applicazione React.
 * Questo file si occupa di inizializzare l'ambiente e di renderizzare
 * il componente radice dell'app nel DOM.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';

/**
 * Importazione del file di inizializzazione di Firebase.
 * Questa importazione è posizionata qui, nel punto più alto dell'albero dei componenti,
 * per garantire che la configurazione della persistenza di Firebase venga eseguita
 * immediatamente all'avvio dell'app, prima che qualsiasi altro componente React
 * venga montato o renderizzato. Questo assicura che lo stato di autenticazione
 * sia gestito correttamente fin dal principio.
 */
import './firebase/init.js';

// Importazione del componente principale dell'applicazione.
import App from './App.jsx';

// Importazione dei fogli di stile globali per l'applicazione.
import 'bootstrap/dist/css/bootstrap.min.css'; // Stili del framework Bootstrap.
import 'bootstrap-icons/font/bootstrap-icons.css'; // Icone di Bootstrap.

/**
 * Renderizza l'applicazione nel DOM.
 * Utilizza il metodo `createRoot` di React 18 per ottenere prestazioni migliori
 * e un'API più moderna per il rendering.
 * Il componente <App /> è avvolto da <React.StrictMode> per abilitare controlli
 * aggiuntivi e avvisi durante lo sviluppo, aiutando a identificare potenziali problemi.
 */
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);