/**
 * @file src/features/stops/stopsSlice.js
 * @description Slice Redux per la gestione delle "tappe" (stops) di un itinerario.
 * Contiene la logica per creare, recuperare ed eliminare le tappe associate a un
 * viaggio specifico, interfacciandosi con la sottocollezione 'stops' in Firestore.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { db } from '../../firebase/config';
import { collection, addDoc, getDocs, query, orderBy, serverTimestamp, Timestamp, deleteDoc, doc } from 'firebase/firestore';

/**
 * Thunk asincrono per creare una nuova tappa in un itinerario.
 * @param {object} payload - Oggetto contenente l'ID del viaggio (`tripId`) e i dati della tappa (`stopData`).
 */
export const createStop = createAsyncThunk(
  'stops/createStop',
  async ({ tripId, stopData }, { getState, rejectWithValue }) => {
    try {
      // Otteniamo lo stato attuale delle tappe per calcolare il nuovo indice d'ordine.
      const { stops } = getState();
      const orderIndex = stops.items.length;
      // Convertiamo la data ISO stringa dell'ETA in un oggetto Timestamp di Firestore,
      // che è il formato corretto per essere salvato e ordinato nel database.
      const etaTimestamp = Timestamp.fromDate(new Date(stopData.etaISO));
      const stopDoc = { ...stopData, etaISO: etaTimestamp, orderIndex, createdAt: serverTimestamp() };

      // Aggiungiamo il nuovo documento alla sottocollezione 'stops' del viaggio specificato.
      const docRef = await addDoc(collection(db, 'trips', tripId, 'stops'), stopDoc);

      /**
       * Per un aggiornamento istantaneo dell'interfaccia utente (UI), restituiamo un oggetto
       * che sia "serializzabile", ovvero che non contenga tipi di dati non standard come
       * i Timestamp di Firestore. Convertiamo il timestamp `createdAt` (che verrebbe generato
       * lato client) in una stringa ISO per evitare errori di serializzazione in Redux Toolkit.
       */
      return {
          id: docRef.id,
          ...stopData,
          orderIndex,
          createdAt: new Date().toISOString(), // Aggiungiamo un timestamp serializzabile.
      };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Thunk asincrono per recuperare tutte le tappe di un dato itinerario.
 * @param {string} tripId - L'ID del viaggio di cui recuperare le tappe.
 */
export const fetchStops = createAsyncThunk(
  'stops/fetchStops',
  async (tripId, { rejectWithValue }) => {
    try {
      const stopsCollectionRef = collection(db, 'trips', tripId, 'stops');
      // Creiamo una query per recuperare le tappe e ordinarle per 'orderIndex'.
      const q = query(stopsCollectionRef, orderBy('orderIndex'));
      const querySnapshot = await getDocs(q);

      /**
       * *** CORREZIONE CHIAVE PER LA SERIALIZZAZIONE ***
       * Quando i dati vengono recuperati da Firestore, i campi di tipo data/ora sono
       * oggetti `Timestamp`. Questi oggetti non sono serializzabili e causerebbero
       * un errore se inseriti direttamente nello store di Redux.
       * Per risolvere, mappiamo ogni documento e convertiamo esplicitamente
       * i campi `etaISO` e `createdAt` in stringhe ISO (es. "2023-10-27T10:00:00.000Z"),
       * che sono un formato standard e serializzabile.
       */
      return querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          etaISO: data.etaISO?.toDate().toISOString() || null, // Converte il Timestamp ETA
          createdAt: data.createdAt?.toDate().toISOString() || null, // Converte il Timestamp di creazione
        };
      });
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Thunk asincrono per eliminare una tappa.
 * @param {object} payload - Oggetto contenente `tripId` e `stopId`.
 */
export const deleteStop = createAsyncThunk(
  'stops/deleteStop',
  async ({ tripId, stopId }, { rejectWithValue }) => {
    try {
      const stopDocRef = doc(db, 'trips', tripId, 'stops', stopId);
      await deleteDoc(stopDocRef);
      // Restituiamo l'ID della tappa eliminata in modo che il reducer possa
      // rimuoverla dall'array nello store.
      return stopId;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Stato iniziale per questo slice.
const initialState = {
  items: [],      // Array che conterrà le tappe dell'itinerario corrente.
  status: 'idle', // Stato del caricamento (idle, loading, succeeded, failed).
  error: null,    // Eventuale messaggio di errore.
};

// Creazione dello slice 'stops'.
const stopsSlice = createSlice({
  name: 'stops',
  initialState,
  reducers: {
    // Reducer sincrono per pulire lo stato delle tappe.
    // Viene chiamato quando si lascia la pagina di dettaglio di un itinerario.
    clearStops: (state) => {
      state.items = [];
      state.status = 'idle';
      state.error = null;
    }
  },
  // `extraReducers` gestisce le azioni create dai thunk asincroni.
  extraReducers: (builder) => {
    builder
      // Gestione degli stati per fetchStops
      .addCase(fetchStops.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchStops.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // Carichiamo le tappe recuperate nello stato.
      })
      .addCase(fetchStops.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      // Gestione di createStop
      .addCase(createStop.fulfilled, (state, action) => {
        // Aggiungiamo la nuova tappa all'array esistente per un aggiornamento UI istantaneo.
        state.items.push(action.payload);
      })
      // Gestione di deleteStop
      .addCase(deleteStop.fulfilled, (state, action) => {
        // Rimuoviamo la tappa eliminata dall'array filtrando per ID.
        state.items = state.items.filter(stop => stop.id !== action.payload);
      });
  },
});

// Esportiamo l'azione sincrona.
export const { clearStops } = stopsSlice.actions;
// Esportiamo il reducer generato.
export default stopsSlice.reducer;