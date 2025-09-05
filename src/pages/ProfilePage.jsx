/**
 * @file src/pages/ProfilePage.jsx
 * @description Pagina che consente all'utente di gestire il proprio profilo,
 * includendo la modifica delle preferenze e il cambio della password.
 */

import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { updateUserProfile } from '../features/auth/authSlice';
import { auth } from '../firebase/config';
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from 'firebase/auth';

// Schema di validazione per il form delle preferenze utilizzando Zod.
// Definisce i valori accettabili per ogni campo.
const preferencesSchema = z.object({
  unit: z.enum(['C', 'F']),       // Unità di temperatura: Celsius o Fahrenheit.
  clock: z.enum(['12h', '24h']), // Formato orario: 12 o 24 ore.
  lang: z.enum(['it', 'en']),     // Lingua: Italiano o Inglese.
});

// Schema di validazione per il form di cambio password.
const passwordSchema = z.object({
  oldPassword: z.string().min(1, "La vecchia password è richiesta."),
  newPassword: z.string().min(6, "La nuova password deve essere di almeno 6 caratteri."),
  confirmPassword: z.string(),
}).refine(data => data.newPassword === data.confirmPassword, {
  // `refine` aggiunge una validazione personalizzata per assicurarsi che le due
  // nuove password inserite coincidano.
  message: "Le nuove password non coincidono.",
  path: ["confirmPassword"], // Associa questo messaggio di errore al campo 'confirmPassword'.
});


export default function ProfilePage() {
  const dispatch = useDispatch();
  // Selezioniamo i dati dell'utente e lo stato di autenticazione dallo store Redux.
  const { user, status } = useSelector(state => state.auth);

  // Stati locali per gestire i messaggi di feedback all'utente.
  const [prefsUpdateSuccess, setPrefsUpdateSuccess] = useState(false);
  const [passwordUpdateSuccess, setPasswordUpdateSuccess] = useState(false);
  const [passwordUpdateError, setPasswordUpdateError] = useState(null);

  // Inizializzazione di React Hook Form per il form delle preferenze.
  const { register: registerPrefs, handleSubmit: handleSubmitPrefs, reset: resetPrefs, formState: { errors: errorsPrefs, isSubmitting: isSubmittingPrefs, isDirty: isDirtyPrefs } } = useForm({
    resolver: zodResolver(preferencesSchema), // Utilizziamo Zod per la validazione.
    // Impostiamo i valori di default del form con le preferenze dell'utente o valori predefiniti.
    defaultValues: user?.preferences || { unit: 'C', clock: '24h', lang: 'it' }
  });

  // Inizializzazione di React Hook Form per il form della password.
  const { register: registerPass, handleSubmit: handleSubmitPass, reset: resetPass, formState: { errors: errorsPass, isSubmitting: isSubmittingPass } } = useForm({
    resolver: zodResolver(passwordSchema),
  });

  // Effetto che si attiva quando i dati dell'utente cambiano.
  // Aggiorna i valori del form delle preferenze con quelli più recenti.
  useEffect(() => {
    if (user?.preferences) {
      resetPrefs(user.preferences);
    }
  }, [user, resetPrefs]);

  // Gestore per il submit del form delle preferenze.
  const onPrefsSubmit = async (data) => {
    setPrefsUpdateSuccess(false); // Resetta il messaggio di successo.
    // Avvia l'azione asincrona per aggiornare il profilo utente su Firestore.
    const result = await dispatch(updateUserProfile({ userId: user.uid, preferences: data }));
    // Se l'azione ha successo, mostra un messaggio di conferma per 3 secondi.
    if (updateUserProfile.fulfilled.match(result)) {
      setPrefsUpdateSuccess(true);
      setTimeout(() => setPrefsUpdateSuccess(false), 3000);
    }
  };

  // Gestore per il submit del form di cambio password.
  const onPasswordSubmit = async (data) => {
    setPasswordUpdateSuccess(false);
    setPasswordUpdateError(null);

    if (!user) return; // Controllo di sicurezza.

    try {
      // Per motivi di sicurezza, Firebase richiede che l'utente si ri-autentichi
      // prima di poter cambiare la password.

      // 1. Creiamo le "credenziali" utilizzando l'email dell'utente e la vecchia password inserita.
      const credential = EmailAuthProvider.credential(user.email, data.oldPassword);

      // 2. Eseguiamo la ri-autenticazione. Se la vecchia password è sbagliata, questo passaggio fallirà.
      await reauthenticateWithCredential(auth.currentUser, credential);

      // 3. Se la ri-autenticazione va a buon fine, procediamo con l'aggiornamento della password.
      await updatePassword(auth.currentUser, data.newPassword);

      setPasswordUpdateSuccess(true);
      resetPass(); // Pulisce i campi del form della password.
      setTimeout(() => setPasswordUpdateSuccess(false), 3000);

    } catch (error) {
      // Gestiamo gli errori specifici di Firebase per fornire feedback chiari.
      if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        setPasswordUpdateError("La vecchia password inserita non è corretta.");
      } else {
        setPasswordUpdateError("Si è verificato un errore. Riprova.");
      }
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-8 col-lg-6">
        <h1 className="mb-4">Profilo Utente</h1>

        {/* Card per la gestione delle preferenze */}
        <div className="card shadow-sm mb-4">
          <div className="card-body p-4">
            <h5 className="card-title mb-3">Ciao, {user?.email}</h5>
            <form onSubmit={handleSubmitPrefs(onPrefsSubmit)} noValidate>
              <fieldset>
                <legend className="fs-6 fw-bold border-bottom pb-2 mb-3">Preferenze</legend>
                {/* Campi per le preferenze */}
                <div className="mb-3"><label className="form-label">Unità di Temperatura</label><div className="d-flex gap-3"><div className="form-check"><input className="form-check-input" type="radio" id="unitC" value="C" {...registerPrefs('unit')} /><label className="form-check-label" htmlFor="unitC">Celsius (°C)</label></div><div className="form-check"><input className="form-check-input" type="radio" id="unitF" value="F" {...registerPrefs('unit')} /><label className="form-check-label" htmlFor="unitF">Fahrenheit (°F)</label></div></div></div>
                <div className="mb-3"><label className="form-label">Formato Orario</label><div className="d-flex gap-3"><div className="form-check"><input className="form-check-input" type="radio" id="clock24" value="24h" {...registerPrefs('clock')} /><label className="form-check-label" htmlFor="clock24">24 Ore</label></div><div className="form-check"><input className="form-check-input" type="radio" id="clock12" value="12h" {...registerPrefs('clock')} /><label className="form-check-label" htmlFor="clock12">12 Ore (AM/PM)</label></div></div></div>
                <div className="mb-3"><label htmlFor="lang" className="form-label">Lingua</label><select id="lang" className="form-select" {...registerPrefs('lang')}><option value="it">Italiano</option><option value="en">Inglese</option></select></div>
              </fieldset>
              <div className="d-flex align-items-center mt-4">
                {/* Il pulsante di salvataggio è disabilitato se il form è in corso di invio o se non ci sono modifiche (`isDirty`). */}
                <button type="submit" className="btn btn-primary" disabled={isSubmittingPrefs || !isDirtyPrefs}>{isSubmittingPrefs ? 'Salvataggio...' : 'Salva Preferenze'}</button>
                {prefsUpdateSuccess && <div className="ms-3 text-success"><i className="bi bi-check-circle-fill me-2"></i>Preferenze aggiornate!</div>}
              </div>
            </form>
          </div>
        </div>

        {/* Card per il cambio password */}
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <form onSubmit={handleSubmitPass(onPasswordSubmit)} noValidate>
              <fieldset>
                <legend className="fs-6 fw-bold border-bottom pb-2 mb-3">Cambia Password</legend>
                {/* Campi per la vecchia e nuova password */}
                <div className="mb-3">
                  <label htmlFor="oldPassword">Vecchia Password</label>
                  <input type="password" id="oldPassword" className={`form-control ${errorsPass.oldPassword ? 'is-invalid' : ''}`} {...registerPass('oldPassword')} />
                  {errorsPass.oldPassword && <div className="invalid-feedback">{errorsPass.oldPassword.message}</div>}
                </div>
                <div className="mb-3">
                  <label htmlFor="newPassword">Nuova Password</label>
                  <input type="password" id="newPassword" className={`form-control ${errorsPass.newPassword ? 'is-invalid' : ''}`} {...registerPass('newPassword')} />
                  {errorsPass.newPassword && <div className="invalid-feedback">{errorsPass.newPassword.message}</div>}
                </div>
                <div className="mb-3">
                  <label htmlFor="confirmPassword">Conferma Nuova Password</label>
                  <input type="password" id="confirmPassword" className={`form-control ${errorsPass.confirmPassword ? 'is-invalid' : ''}`} {...registerPass('confirmPassword')} />
                  {errorsPass.confirmPassword && <div className="invalid-feedback">{errorsPass.confirmPassword.message}</div>}
                </div>
              </fieldset>

              {/* Messaggi di errore o successo per il cambio password */}
              {passwordUpdateError && <div className="alert alert-danger mt-3">{passwordUpdateError}</div>}
              {passwordUpdateSuccess && <div className="alert alert-success mt-3">Password aggiornata con successo!</div>}

              <div className="d-flex align-items-center mt-4">
                <button type="submit" className="btn btn-primary" disabled={isSubmittingPass}>{isSubmittingPass ? 'Aggiornamento...' : 'Cambia Password'}</button>
              </div>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}