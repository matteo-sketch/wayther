/**
 * @file src/pages/LoginPage.jsx
 * @description Pagina che gestisce sia il login che la registrazione degli utenti
 * utilizzando Firebase Authentication.
 */

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { auth, db } from '../firebase/config'; // Importiamo le istanze di Firebase Auth e Firestore.
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Schema di validazione per i campi del form utilizzando Zod.
const schema = z.object({
  email: z.string().email({ message: "Indirizzo email non valido" }),
  password: z.string().min(6, { message: "La password deve essere di almeno 6 caratteri" }),
});

export default function LoginPage() {
  // Stato per alternare tra la modalità di login (true) e registrazione (false).
  const [isLogin, setIsLogin] = useState(true);
  // Stato per memorizzare e mostrare eventuali errori restituiti da Firebase.
  const [firebaseError, setFirebaseError] = useState(null);
  const navigate = useNavigate();
  // Selezioniamo l'utente dallo store Redux per verificare se è già loggato.
  const { user } = useSelector(state => state.auth);

  // Inizializzazione di React Hook Form per la gestione del form.
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema), // Integriamo lo schema Zod per la validazione.
  });

  // Se l'utente è già autenticato, lo reindirizziamo alla homepage per evitare
  // che possa visualizzare nuovamente la pagina di login.
  if (user) {
    return <Navigate to="/" replace />;
  }

  // Gestore del submit del form.
  const onSubmit = async (data) => {
    setFirebaseError(null); // Resettiamo gli errori precedenti.
    try {
      if (isLogin) {
        // Se siamo in modalità login, utilizziamo la funzione di Firebase per l'accesso.
        await signInWithEmailAndPassword(auth, data.email, data.password);
      } else {
        // Se siamo in modalità registrazione:
        // 1. Creiamo un nuovo utente con email e password.
        const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
        // 2. Creiamo un documento corrispondente nella collezione 'users' di Firestore
        //    per memorizzare informazioni aggiuntive (ruolo, preferenze di default).
        await setDoc(doc(db, "users", userCredential.user.uid), {
            email: userCredential.user.email,
            role: 'user', // Ruolo di base per i nuovi utenti.
            preferences: { unit: 'C', clock: '24h', lang: 'it' } // Preferenze predefinite.
        });
      }
      // Se l'operazione ha successo, reindirizziamo l'utente alla homepage.
      navigate('/');
    } catch (error) {
      // In caso di errore da parte di Firebase, lo gestiamo per fornire un feedback
      // chiaro e specifico all'utente.
      switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/invalid-credential':
          setFirebaseError('Credenziali non valide. Controlla email e password.');
          break;
        case 'auth/wrong-password':
          setFirebaseError('Password errata.');
          break;
        case 'auth/email-already-in-use':
          setFirebaseError('Questa email è già stata registrata.');
          break;
        default:
          setFirebaseError('Si è verificato un errore. Riprova.');
          break;
      }
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6 col-lg-5">
        <div className="card shadow-sm">
          <div className="card-body p-4 p-md-5">
            <h2 className="text-center mb-4 fw-bold">{isLogin ? 'Accedi' : 'Registrati'}</h2>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">Indirizzo Email</label>
                <input
                  type="email"
                  id="email"
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  {...register('email')}
                />
                {errors.email && <div className="invalid-feedback">{errors.email.message}</div>}
              </div>

              <div className="mb-3">
                <label htmlFor="password" className="form-label">Password</label>
                <input
                  type="password"
                  id="password"
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  {...register('password')}
                />
                {errors.password && <div className="invalid-feedback">{errors.password.message}</div>}
              </div>

              {firebaseError && <div className="alert alert-danger mt-3" role="alert">{firebaseError}</div>}

              <button type="submit" className="btn btn-primary w-100 mt-3" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                    <span className="ms-2">Caricamento...</span>
                  </>
                ) : (isLogin ? 'Accedi' : 'Crea Account')}
              </button>
            </form>
            <hr className="my-4"/>
            <div className="text-center">
              {/* Pulsante per alternare tra login e registrazione */}
              <button
                className="btn btn-link text-decoration-none"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setFirebaseError(null); // Resetta gli errori quando si cambia modalità.
                }}
              >
                {isLogin ? 'Non hai un account? Registrati' : 'Hai già un account? Accedi'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}