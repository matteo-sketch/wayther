/**
 * @file src/firebase/init.js
 * @description File critico per l'inizializzazione della persistenza di Firebase.
 * Questo codice viene eseguito UNA SOLA VOLTA all'avvio dell'app, prima di qualsiasi
 * altra operazione, per impostare come vengono conservati i dati di autenticazione dell'utente.
 */

// Importiamo le dipendenze necessarie da Firebase Authentication.
import { auth } from './config'; // L'istanza 'auth' principale.
import { setPersistence, browserSessionPersistence } from "firebase/auth"; // Le funzioni per gestire la persistenza.

/**
 * Funzione asincrona auto-eseguita (IIFE - Immediately Invoked Function Expression).
 * Questa funzione imposta la strategia di persistenza dell'autenticazione di Firebase
 * a 'browserSessionPersistence'.
 *
 * Con questa impostazione:
 * - I dati della sessione utente (chi è loggato) vengono salvati solo nella sessione
 * della scheda corrente del browser (sessionStorage).
 * - Quando l'utente chiude la scheda o il browser, la sessione scade e l'utente
 * dovrà effettuare nuovamente il login alla prossima visita.
 * - Questo previene problemi di "dati sporchi" o sessioni indesiderate che possono
 * verificarsi con la persistenza su disco (localStorage), specialmente in
 * scenari di logout/login frequenti.
 */
(async () => {
    try {
        // Applichiamo la persistenza di sessione all'istanza 'auth' di Firebase.
        await setPersistence(auth, browserSessionPersistence);
    } catch (error) {
        // In caso di errore durante l'impostazione, lo registriamo nella console
        // per facilitare il debug.
        console.error("Errore nell'impostare la persistenza di Firebase:", error);
    }
})();