/**
 * @file src/features/places/placesSlice.js
 * @description Slice Redux per la gestione dei luoghi (destinazioni).
 * Include la logica per la ricerca di luoghi tramite API esterna (Nominatim)
 * e per il recupero dei luoghi "in evidenza" da Firestore.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { searchPlaces } from '../../api/nominatim';
import { db } from '../../firebase/config';
import { collection, getDocs } from 'firebase/firestore';

/**
 * Thunk asincrono per cercare luoghi tramite l'API Nominatim.
 * Esegue una query, elabora i risultati per rimuovere duplicati e normalizzare i dati,
 * e li restituisce in un formato standard per l'applicazione.
 * @param {string} query - Il termine di ricerca inserito dall'utente.
 * @returns {Promise<Array<object>>} Un array di oggetti luogo formattati.
 */
export const fetchPlaces = createAsyncThunk(
  'places/fetchPlaces',
  async (query, { rejectWithValue }) => {
    try {
      const response = await searchPlaces(query);
      // Validazione della risposta dell'API.
      if (!Array.isArray(response)) throw new Error('Formato risposta API non valido.');

      // Logica per rimuovere luoghi duplicati basandosi sul nome normalizzato.
      const uniquePlaces = [];
      const seen = new Set();
      for (const place of response) {
        // Normalizza il nome rimuovendo parti numeriche (come i CAP) e spazi extra.
        const normalized = place.display_name.split(',').map(p => p.trim()).filter(p => !/^\d+$/.test(p)).join(', ');
        if (!seen.has(normalized)) {
          seen.add(normalized);
          uniquePlaces.push(place);
        }
      }

      // Mappa i risultati in un formato di dati coerente per l'applicazione.
      return uniquePlaces.map(place => ({
        id: place.place_id,
        name: place.display_name,
        lat: parseFloat(place.lat),
        lon: parseFloat(place.lon),
        country: place.address?.country || 'Paese non disponibile',
        country_code: place.address?.country_code
      }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Thunk asincrono per recuperare i luoghi suggeriti (featured) da Firestore.
 * @returns {Promise<Array<object>>} Un array di oggetti luogo provenienti dal database.
 */
export const fetchFeaturedPlaces = createAsyncThunk(
  'places/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const querySnapshot = await getDocs(collection(db, 'featured_places'));
      // Mappa i documenti Firestore nel formato standard dell'applicazione.
      return querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Stato iniziale per la slice dei luoghi.
const initialState = {
  items: [],      // Array unico per contenere sia i risultati di ricerca che i luoghi suggeriti.
  status: 'idle', // Stato del caricamento ('idle' | 'loading' | 'succeeded' | 'failed').
  error: null,    // Eventuale messaggio di errore.
};

const placesSlice = createSlice({
  name: 'places',
  initialState,
  // Reducers sincroni.
  reducers: {
    /**
     * Svuota la lista dei luoghi e resetta lo stato a 'idle'.
     * Utile quando si lascia una pagina o si inizia una nuova ricerca.
     * @param {object} state - Lo stato corrente.
     */
    clearPlaces: (state) => {
      state.items = [];
      state.status = 'idle';
    },
  },
  // Gestisce lo stato dei thunk asincroni.
  extraReducers: (builder) => {
    builder
      // Gestione di fetchPlaces (ricerca live)
      .addCase(fetchPlaces.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchPlaces.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // Sostituisce i luoghi con i risultati della ricerca.
      })
      .addCase(fetchPlaces.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // Gestione di fetchFeaturedPlaces (suggeriti)
      .addCase(fetchFeaturedPlaces.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchFeaturedPlaces.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // Sostituisce i luoghi con i suggeriti.
      })
      .addCase(fetchFeaturedPlaces.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      });
  },
});

export const { clearPlaces } = placesSlice.actions;
export default placesSlice.reducer;