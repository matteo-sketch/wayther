/**
 * @file src/features/trips/tripsSlice.js
 * @description Slice Redux per la gestione degli itinerari (trips).
 * Contiene la logica asincrona (thunks) per creare, leggere, aggiornare
 * ed eliminare (CRUD) gli itinerari su Firestore.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { db } from '../../firebase/config';
import { collection, addDoc, getDocs, query, where, serverTimestamp, deleteDoc, doc, updateDoc, getDocs as getSubDocs } from 'firebase/firestore';

/**
 * Thunk per creare un nuovo itinerario in Firestore.
 * @param {{tripData: object, userId: string}} payload - Dati dell'itinerario e ID dell'utente.
 * @returns {Promise<object>} L'itinerario creato, con ID e timestamp.
 */
export const createTrip = createAsyncThunk(
  'trips/createTrip',
  async ({ tripData, userId }, { rejectWithValue }) => {
    try {
      const docRef = await addDoc(collection(db, 'trips'), {
        ...tripData,
        userId,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      // Restituisce i dati per l'aggiornamento immediato dello stato Redux.
      return { id: docRef.id, ...tripData, createdAt: new Date().toISOString() };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Thunk per recuperare tutti gli itinerari di un utente specifico da Firestore.
 * @param {string} userId - L'ID dell'utente di cui recuperare gli itinerari.
 * @returns {Promise<Array<object>>} Un array di itinerari.
 */
export const fetchTrips = createAsyncThunk(
  'trips/fetchTrips',
  async (userId, { rejectWithValue }) => {
    try {
      const q = query(collection(db, 'trips'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      const trips = querySnapshot.docs.map(doc => {
        const data = doc.data();
        // Converte i timestamp di Firestore in stringhe ISO per la serializzazione in Redux.
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate().toISOString() || null,
          updatedAt: data.updatedAt?.toDate().toISOString() || null
        };
      });
      return trips;
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Thunk per eliminare un itinerario e tutte le sue tappe (sottocollezione) da Firestore.
 * @param {string} tripId - L'ID dell'itinerario da eliminare.
 * @returns {Promise<string>} L'ID dell'itinerario eliminato.
 */
export const deleteTrip = createAsyncThunk(
  'trips/deleteTrip',
  async (tripId, { rejectWithValue }) => {
    try {
      // Prima elimina tutte le tappe nella sottocollezione 'stops'.
      const stopsRef = collection(db, 'trips', tripId, 'stops');
      const stopsSnapshot = await getSubDocs(stopsRef);
      const deletePromises = stopsSnapshot.docs.map(stopDoc => deleteDoc(stopDoc.ref));
      await Promise.all(deletePromises);

      // Poi elimina il documento principale dell'itinerario.
      await deleteDoc(doc(db, 'trips', tripId));
      return tripId; // Restituisce l'ID per rimuoverlo dallo stato Redux.
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

/**
 * Thunk per aggiornare il nome e le note di un itinerario esistente.
 * @param {{tripId: string, newName: string, newNotes: string}} payload - Dati per l'aggiornamento.
 * @returns {Promise<object>} Un oggetto con ID, nuovo nome e nuove note per l'aggiornamento dello stato.
 */
export const renameTrip = createAsyncThunk(
  'trips/renameTrip',
  async ({ tripId, newName, newNotes }, { rejectWithValue }) => {
    try {
      const tripDocRef = doc(db, 'trips', tripId);
      const updatedData = {
        name: newName,
        notes: newNotes,
        updatedAt: serverTimestamp() // Aggiorna il timestamp di modifica.
      };
      await updateDoc(tripDocRef, updatedData);
      return { id: tripId, name: newName, notes: newNotes };
    } catch (error) {
      return rejectWithValue(error.message);
    }
  }
);

// Stato iniziale per la slice degli itinerari.
const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

const tripsSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {}, // Nessun reducer sincrono personalizzato.
  // Gestione dello stato dei thunk asincroni.
  extraReducers: (builder) => {
    builder
      .addCase(createTrip.fulfilled, (state, action) => {
        // Aggiunge il nuovo itinerario alla lista senza dover ricaricare tutto.
        state.items.push(action.payload);
      })
      .addCase(fetchTrips.pending, (state) => { state.status = 'loading'; })
      .addCase(fetchTrips.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload; // Sostituisce la lista con quella aggiornata.
      })
      .addCase(fetchTrips.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload;
      })
      .addCase(deleteTrip.fulfilled, (state, action) => {
        // Rimuove l'itinerario eliminato dalla lista.
        state.items = state.items.filter(trip => trip.id !== action.payload);
      })
      .addCase(renameTrip.fulfilled, (state, action) => {
        // Trova l'itinerario e aggiorna nome e note direttamente nello stato.
        const index = state.items.findIndex(trip => trip.id === action.payload.id);
        if (index !== -1) {
          state.items[index].name = action.payload.name;
          state.items[index].notes = action.payload.notes;
        }
      });
  },
});

export default tripsSlice.reducer;