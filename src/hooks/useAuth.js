/**
 * @file src/hooks/useAuth.js
 * @description Hook React personalizzato per gestire lo stato di autenticazione dell'utente.
 * Utilizza il listener `onAuthStateChanged` di Firebase per rilevare i cambiamenti
 * nello stato di login (utente loggato o sloggato) e aggiorna lo store Redux
 * di conseguenza.
 */

import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { setUser, setAuthReady, logoutAction, setStatus } from '../features/auth/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();

  // useEffect viene eseguito una sola volta al montaggio del componente
  // che utilizza questo hook (tipicamente il componente App).
  useEffect(() => {
    // onAuthStateChanged è un listener che rimane attivo e notifica
    // ogni cambiamento dello stato di autenticazione.
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Se un utente è autenticato, impostiamo lo stato su 'loading'
        // mentre recuperiamo i dettagli del suo profilo da Firestore.
        dispatch(setStatus('loading'));

        // Recupera il documento utente dalla collezione 'users' usando l'UID.
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          // Se il profilo esiste in Firestore, uniamo i dati del profilo
          // con quelli dell'autenticazione (uid, email) e li salviamo nello store.
          dispatch(setUser({
            ...docSnap.data(),
            uid: user.uid,
            email: user.email,
          }));
        } else {
          // Se l'utente esiste in Firebase Auth ma non in Firestore,
          // eseguiamo il logout per mantenere la consistenza dei dati.
          dispatch(logoutAction());
        }
      } else {
        // Se non c'è nessun utente, eseguiamo l'azione di logout.
        dispatch(logoutAction());
      }
      // In ogni caso, una volta completato il controllo, impostiamo authReady a true,
      // sbloccando il rendering del resto dell'applicazione.
      dispatch(setAuthReady(true));
    });

    // La funzione di cleanup restituita da useEffect si occupa di
    // rimuovere il listener quando il componente viene smontato,
    // per evitare memory leak.
    return () => unsubscribe();
  }, [dispatch]);

};