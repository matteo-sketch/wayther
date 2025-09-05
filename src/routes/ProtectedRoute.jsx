/**
 * @file src/routes/ProtectedRoute.jsx
 * @description Componente per la gestione di rotte protette che richiedono l'autenticazione.
 * Verifica lo stato di autenticazione dell'utente prima di renderizzare il contenuto protetto.
 * Mostra un indicatore di caricamento mentre lo stato dell'utente viene verificato e reindirizza
 * alla pagina di login se l'utente non è autenticato.
 */

import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

/**
 * Componente che funge da guardiano per le rotte accessibili solo dopo il login.
 * @param {{children: React.ReactNode}} props - Le proprietà del componente, che includono i componenti figli da renderizzare.
 * @returns {React.ReactNode} Renderizza i componenti figli se l'utente è autenticato,
 * altrimenti un indicatore di caricamento o un reindirizzamento a /login.
 */
export default function ProtectedRoute({ children }) {
  // Accesso allo stato di autenticazione e al profilo utente tramite Redux.
  const { user, status } = useSelector(state => state.auth);
  const location = useLocation();

  // Se lo stato di autenticazione è in fase di caricamento, mostra uno spinner.
  // Questo previene reindirizzamenti prematuri mentre si attende la risposta dal server.
  if (status === 'loading') {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '50vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Caricamento...</span>
        </div>
      </div>
    );
  }

  // Se l'utente non è autenticato, reindirizza alla pagina di login.
  // L'oggetto `state` viene usato per conservare la pagina di provenienza (`from`),
  // permettendo di reindirizzare l'utente alla pagina che stava cercando di visitare dopo il login.
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Se l'utente è autenticato, renderizza i componenti figli.
  return children;
}