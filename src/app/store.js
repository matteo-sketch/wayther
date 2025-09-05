/**
 * @file src/app/store.js
 * @description Configurazione dello store Redux per la gestione dello stato globale dell'applicazione.
 * Utilizza Redux Toolkit, che semplifica la creazione e la gestione dello store.
 */

import { configureStore, combineReducers } from '@reduxjs/toolkit';

// Importiamo i "reducer" da ogni "slice" di stato.
// Ogni reducer è responsabile della gestione di una porzione specifica dello stato globale.
import authReducer from '../features/auth/authSlice';       // Gestisce l'autenticazione e i dati utente.
import placesReducer from '../features/places/placesSlice';   // Gestisce la ricerca e i luoghi in evidenza.
import weatherReducer from '../features/weather/weatherSlice'; // Gestisce i dati meteo.
import tripsReducer from '../features/trips/tripsSlice';     // Gestisce gli itinerari (viaggi).
import stopsReducer from '../features/stops/stopsSlice';     // Gestisce le tappe di un itinerario.

/**
 * Combina tutti i reducer specifici in un unico "appReducer".
 * L'oggetto risultante avrà una struttura tipo:
 * {
 * auth: (stato auth gestito da authReducer),
 * places: (stato places gestito da placesReducer),
 * ...
 * }
 */
const appReducer = combineReducers({
  auth: authReducer,
  places: placesReducer,
  weather: weatherReducer,
  trips: tripsReducer,
  stops: stopsReducer,
});

/**
 * "Root Reducer": un reducer wrapper che intercetta azioni specifiche
 * per modificare il comportamento di tutti gli altri reducer.
 *
 * In questo caso, intercetta l'azione 'auth/logoutAction'. Quando un utente
 * effettua il logout, vogliamo resettare completamente lo stato dell'applicazione
 * al suo valore iniziale.
 * Passando `undefined` come stato all'appReducer, Redux reinizializza
 * ogni slice al suo `initialState`. Questo previene che dati di un utente
 * precedente rimangano visibili dopo il logout.
 *
 * @param {Object} state - Lo stato corrente dell'applicazione.
 * @param {Object} action - L'azione dispatchata.
 * @returns {Object} Il nuovo stato dell'applicazione.
 */
const rootReducer = (state, action) => {
  if (action.type === 'auth/logoutAction') {
    // Se l'azione è un logout, resettiamo lo stato.
    state = undefined;
  }
  return appReducer(state, action);
};

/**
 * Crea e configura lo store Redux.
 * `configureStore` di Redux Toolkit si occupa di:
 * - Applicare il `rootReducer`.
 * - Abilitare automaticamente il middleware Redux Thunk (per le azioni asincrone).
 * - Abilitare i Redux DevTools in ambiente di sviluppo per un facile debug.
 */
export const store = configureStore({
  reducer: rootReducer,
});