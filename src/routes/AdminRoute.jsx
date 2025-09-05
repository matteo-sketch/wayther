/**
 * @file src/routes/AdminRoute.jsx
 * @description Componente per la gestione di rotte protette accessibili esclusivamente
 * agli utenti con il ruolo di 'admin'.
 */

import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

/**
 * Componente che protegge una rotta, rendendola accessibile solo agli amministratori.
 * @param {{children: React.ReactNode}} props - Le proprietà del componente, che includono i componenti figli da renderizzare.
 * @returns {React.ReactNode} Renderizza i componenti figli se l'utente è un admin,
 * altrimenti reindirizza alla pagina principale.
 */
export default function AdminRoute({ children }) {
  // Accesso al profilo utente dallo store di Redux per verificarne il ruolo.
  const { user } = useSelector(state => state.auth);

  // Se l'utente non è loggato o il suo ruolo non è 'admin',
  // viene reindirizzato alla homepage. L'opzione `replace` sostituisce
  // la rotta corrente nella cronologia di navigazione.
  if (!user || user.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  // Se l'utente è un admin, renderizza il contenuto protetto.
  return children;
}