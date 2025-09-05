/**
 * @file src/features/auth/authSlice.js
 * @description Slice Redux per la gestione dello stato di autenticazione.
 * Gestisce i dati dell'utente, lo stato di caricamento dell'autenticazione,
 * e le azioni per il login, logout e l'aggiornamento del profilo utente.
 */

import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase/config';

/**
 * Thunk asincrono per aggiornare le preferenze dell'utente nel database Firestore.
 * @param {{userId: string, preferences: object}} payload - L'ID dell'utente e il nuovo oggetto delle preferenze.
 * @returns {Promise<object>} Le preferenze aggiornate in caso di successo.
 */
export const updateUserProfile = createAsyncThunk(
  'auth/updateProfile',
  async ({ userId, preferences }, { rejectWithValue, dispatch }) => {
    try {
      const userDocRef = doc(db, 'users', userId);
      // Aggiorna il documento utente in Firestore.
      await updateDoc(userDocRef, { preferences });
      // Aggiorna lo stato locale nello store Redux senza dover ricaricare i dati.
      dispatch(updateUserPreferences(preferences));
      return preferences;
    } catch (error) {
      // Gestisce eventuali errori durante l'operazione.
      return rejectWithValue(error.message);
    }
  }
);

// Stato iniziale per la slice di autenticazione.
const initialState = {
  user: null,       // Conterrà i dati dell'utente se autenticato.
  authReady: false, // Diventa true quando il controllo iniziale dell'auth è completato.
  status: 'idle',   // Stato del processo di autenticazione/aggiornamento ('idle' | 'loading' | 'succeeded' | 'failed').
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  // Reducers sincroni per modificare lo stato.
  reducers: {
    /**
     * Imposta i dati dell'utente e aggiorna lo stato a 'succeeded'.
     * @param {object} state - Lo stato corrente.
     * @param {object} action - L'azione con i dati dell'utente nel payload.
     */
    setUser: (state, action) => {
      state.user = action.payload;
      state.status = action.payload ? 'succeeded' : 'idle';
    },
    /**
     * Imposta lo stato `authReady`, indicando che il controllo iniziale è terminato.
     * @param {object} state - Lo stato corrente.
     * @param {object} action - L'azione con il valore booleano nel payload.
     */
    setAuthReady: (state, action) => {
      state.authReady = action.payload;
    },
    /**
     * Imposta manualmente lo stato del processo (es. 'loading').
     * @param {object} state - Lo stato corrente.
     * @param {object} action - L'azione con la stringa di stato nel payload.
     */
    setStatus: (state, action) => {
        state.status = action.payload;
    },
    /**
     * Resetta lo stato in seguito al logout dell'utente.
     * @param {object} state - Lo stato corrente.
     */
    logoutAction: (state) => {
      state.user = null;
      state.status = 'idle';
    },
    /**
     * Aggiorna solo le preferenze dell'utente nello stato esistente.
     * @param {object} state - Lo stato corrente.
     * @param {object} action - L'azione con il nuovo oggetto preferenze nel payload.
     */
    updateUserPreferences: (state, action) => {
      if (state.user) {
        state.user.preferences = action.payload;
      }
    }
  },
  // Gestisce i thunk asincroni (azioni con stati pending/fulfilled/rejected).
  extraReducers: (builder) => {
    builder
      .addCase(updateUserProfile.pending, (state) => { state.status = 'loading'; })
      .addCase(updateUserProfile.fulfilled, (state) => { state.status = 'succeeded'; })
      .addCase(updateUserProfile.rejected, (state) => { state.status = 'failed'; });
  },
});

// Esporta le azioni sincrone per poterle usare nei componenti.
export const { setUser, setAuthReady, setStatus, logoutAction, updateUserPreferences } = authSlice.actions;
// Esporta il reducer per includerlo nello store globale.
export default authSlice.reducer;