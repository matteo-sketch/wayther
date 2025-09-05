/**
 * @file src/api/openMeteo.js
 * @description Client API per interagire con il servizio meteo Open-Meteo.
 * Questo modulo fornisce una funzione per ottenere previsioni meteo orarie
 * per una data latitudine e longitudine.
 */

// URL di base per le richieste all'API di Open-Meteo.
const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast?";

/**
 * Recupera le previsioni meteo orarie da Open-Meteo.
 *
 * @param {number} latitude - La latitudine della località.
 * @param {number} longitude - La longitudine della località.
 * @returns {Promise<Object>} Una Promise che si risolve con i dati meteo restituiti dall'API.
 * @throws {Error} Lancia un errore se latitudine o longitudine non sono fornite,
 * o in caso di problemi di rete o risposta non valida dall'API.
 */
export const getHourlyWeather = async (latitude, longitude) => {
  // Validazione dell'input: latitudine e longitudine sono obbligatorie.
  if (!latitude || !longitude) {
    throw new Error("Latitudine e longitudine sono richieste.");
  }

  // Costruisce i parametri della richiesta URL.
  const params = new URLSearchParams({
    latitude: latitude,
    longitude: longitude,
    /**
     * Specifichiamo le variabili orarie che vogliamo ricevere.
     * - 'temperature_2m': Temperatura a 2 metri dal suolo (in Celsius, di default).
     * - 'weather_code': Codice numerico che rappresenta le condizioni meteo (es. 0 per sereno).
     * - 'precipitation_probability': Probabilità di precipitazioni in percentuale.
     */
    hourly: 'temperature_2m,weather_code,precipitation_probability',
    // 'timezone: auto' indica all'API di determinare automaticamente il fuso orario
    // in base alle coordinate fornite, garantendo che gli orari siano corretti.
    timezone: 'auto',
  });

  try {
    // Esegue la richiesta GET all'API.
    const response = await fetch(`${OPEN_METEO_BASE_URL}${params}`);

    // Controlla se la risposta non è andata a buon fine.
    if (!response.ok) {
      // Se l'API restituisce un errore (es. parametri non validi), il corpo della risposta
      // spesso contiene un motivo specifico. Lo estraiamo per fornire un messaggio
      // di errore più dettagliato.
      const errorBody = await response.json();
      throw new Error(`Errore API: ${errorBody.reason}`);
    }

    // Estrae i dati JSON dalla risposta.
    const data = await response.json();
    return data; // Restituisce l'oggetto con i dati meteo.

  } catch (error) {
    // Cattura qualsiasi errore, lo registra nella console per il debug
    // e lo rilancia per essere gestito a un livello superiore.
    console.error("[Open-Meteo API Error]", error);
    throw error;
  }
};