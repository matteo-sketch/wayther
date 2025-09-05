/**
 * @file src/features/weather/weatherSlice.js
 * @description Slice Redux per la gestione dei dati meteorologici.
 * Organizza i dati per località (latitudine, longitudine) per evitare richieste duplicate
 * e gestisce il recupero delle previsioni orarie dall'API Open-Meteo.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { getHourlyWeather } from '../../api/openMeteo';

/**
 * Funzione di utilità per creare una chiave univoca da una coppia di coordinate.
 * @param {number} lat - Latitudine.
 * @param {number} lon - Longitudine.
 * @returns {string} Una stringa nel formato "lat,lon".
 */
const locKey = (lat, lon) => `${lat},${lon}`;

/**
 * Converte una temperatura da Celsius a Fahrenheit.
 * @param {number} c - La temperatura in gradi Celsius.
 * @returns {number} La temperatura in gradi Fahrenheit.
 */
const cToF = (c) => (c * 9) / 5 + 32;

/**
 * Thunk asincrono per scaricare i dati meteo per una specifica località.
 * I dati vengono poi normalizzati e arricchiti con la temperatura in Fahrenheit.
 * @param {{lat: number, lon: number}} payload - Le coordinate della località.
 * @returns {Promise<object>} Un oggetto contenente la chiave della località e i dati meteo orari.
 */
export const fetchWeatherForLocation = createAsyncThunk(
  'weather/fetchWeatherForLocation',
  async ({ lat, lon }, { rejectWithValue }) => {
    try {
      const data = await getHourlyWeather(lat, lon);

      // Normalizza i dati ricevuti dall'API per renderli coerenti con l'uso nell'app.
      const hourly = data?.hourly || {};
      const tempC = hourly.temperature_2m || [];
      const transformed = {
        time: hourly.time || [],
        weather_code: hourly.weather_code || [],
        precipitation_probability: hourly.precipitation_probability || [],
        temperature_2m_celsius: tempC,
        temperature_2m_fahrenheit: tempC.map(cToF), // Calcola e aggiunge le temperature in Fahrenheit.
      };

      return { key: locKey(lat, lon), hourly: transformed };
    } catch (err) {
      return rejectWithValue(err.message || 'Errore meteo');
    }
  }
);

// Stato iniziale della slice.
const initialState = {
  // I dati meteo sono memorizzati in un oggetto, usando "lat,lon" come chiave.
  // Questo previene richieste multiple per la stessa località (caching).
  byLocation: {
    // Esempio: "44.123,8.456": { status: 'succeeded', data: {...}, error: null }
  },
};

const weatherSlice = createSlice({
  name: 'weather',
  initialState,
  reducers: {
    /**
     * Svuota la cache dei dati meteo, forzando un nuovo caricamento alla prossima richiesta.
     * @param {object} state - Lo stato corrente.
     */
    clearWeatherCache: (state) => {
      state.byLocation = {};
    },
  },
  extraReducers: (builder) => {
    builder
      // Quando la richiesta parte, imposta lo stato per quella località a 'loading'.
      .addCase(fetchWeatherForLocation.pending, (state, action) => {
        const { lat, lon } = action.meta.arg || {};
        const key = locKey(lat, lon);
        state.byLocation[key] = {
          status: 'loading',
          data: null,
          error: null,
        };
      })
      // Quando la richiesta ha successo, memorizza i dati e imposta lo stato a 'succeeded'.
      .addCase(fetchWeatherForLocation.fulfilled, (state, action) => {
        const { key, hourly } = action.payload;
        state.byLocation[key] = {
          status: 'succeeded',
          data: hourly,
          error: null,
        };
      })
      // In caso di errore, memorizza il messaggio e imposta lo stato a 'failed'.
      .addCase(fetchWeatherForLocation.rejected, (state, action) => {
        const { lat, lon } = action.meta.arg || {};
        const key = locKey(lat, lon);
        state.byLocation[key] = {
          status: 'failed',
          data: null,
          error: action.payload || 'Errore meteo',
        };
      });
  },
});

export const { clearWeatherCache } = weatherSlice.actions;
export default weatherSlice.reducer;