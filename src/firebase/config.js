/**
 * @file src/firebase/config.js
 * @description File di configurazione e inizializzazione di Firebase.
 * Legge le chiavi di configurazione dalle variabili d'ambiente (tramite Vite)
 * e inizializza i servizi Firebase necessari per l'applicazione, come
 * Authentication e Firestore.
 */

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Oggetto di configurazione di Firebase, popolato tramite variabili d'ambiente
// per ragioni di sicurezza e portabilità.
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Inizializza l'applicazione Firebase con la configurazione fornita.
const app = initializeApp(firebaseConfig);

// Crea ed esporta le istanze dei singoli servizi Firebase che verranno utilizzati
// in altre parti dell'applicazione.
export const auth = getAuth(app);       // Servizio di Autenticazione
export const db = getFirestore(app);      // Servizio Database (Firestore)

// Esporta l'istanza principale dell'app Firebase.
export default app;