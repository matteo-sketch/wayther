/**
 * @file src/api/nominatim.js
 * @description Client API per interagire con il servizio di geocodifica Nominatim di OpenStreetMap.
 * Questo modulo fornisce una funzione per cercare luoghi geografici tramite una query di testo.
 */

// URL di base per le richieste all'API di Nominatim.
const NOMINATIM_BASE_URL = "https://nominatim.openstreetmap.org/search?";

/**
 * Esegue una ricerca di luoghi (geocodifica) utilizzando l'API di Nominatim.
 *
 * @param {string} query - La stringa di testo da cercare (es. "Roma", "Torre Eiffel").
 * @returns {Promise<Array<Object>>} Una Promise che si risolve con un array di risultati
 * di luoghi trovati. Se la query è vuota, restituisce un array vuoto.
 * @throws {Error} Lancia un errore in caso di problemi di rete o se l'API restituisce
 * una risposta non valida (es. status non 200 OK).
 */
export const searchPlaces = async (query) => {
  // Se la query di ricerca è vuota o non definita, restituisce immediatamente un array vuoto
  // per evitare una chiamata API non necessaria.
  if (!query) {
    return [];
  }

  // Costruisce i parametri della richiesta URL in modo sicuro.
  const params = new URLSearchParams({
    q: query,           // La stringa di ricerca.
    format: 'json',     // Richiediamo la risposta in formato JSON.
    addressdetails: 1,  // Includiamo dettagli sull'indirizzo (es. paese, città).
    limit: 10,          // Limitiamo il numero di risultati a 10 per ottimizzare le prestazioni.
  });

  try {
    // Esegue la richiesta GET all'API di Nominatim.
    const response = await fetch(`${NOMINATIM_BASE_URL}${params}`, {
      method: 'GET',
      headers: {
        /**
         * L'header 'User-Agent' è obbligatorio per le policy di utilizzo di Nominatim.
         * Fornire un User-Agent unico e descrittivo permette agli amministratori del servizio
         * di identificare l'applicazione in caso di problemi o uso eccessivo delle risorse.
         * È fondamentale personalizzare questo valore per la propria applicazione.
         */
        'User-Agent': 'WaytherApp/1.0 (matteo@postella.it)'
      }
    });

    // Controlla se la risposta della richiesta è andata a buon fine.
    if (!response.ok) {
      // Se la risposta non è "ok" (es. status 404 o 500), lancia un errore
      // per segnalare il problema.
      throw new Error(`Errore di rete: ${response.statusText} (${response.status})`);
    }

    // Estrae i dati JSON dalla risposta.
    const data = await response.json();
    return data; // Restituisce l'array di risultati.

  } catch (error) {
    // Cattura qualsiasi errore (di rete, di parsing, o lanciato manualmente)
    // e lo registra nella console per il debug.
    console.error("[Nominatim API Error]", error);
    // Rilancia l'errore in modo che possa essere gestito dal codice chiamante (es. in un thunk Redux).
    throw error;
  }
};