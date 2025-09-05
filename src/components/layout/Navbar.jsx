/**
 * @file src/components/layout/Navbar.jsx
 * @description Componente che renderizza la barra di navigazione principale.
 * Mostra link diversi a seconda che l'utente sia autenticato o meno e
 * se abbia il ruolo di amministratore. Gestisce anche la funzione di logout.
 */

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { signOut } from 'firebase/auth';
import { auth } from '../../firebase/config';

export default function Navbar() {
  // Recupera le informazioni dell'utente dallo store Redux.
  const { user } = useSelector(state => state.auth);

  /**
   * Gestisce il logout dell'utente da Firebase.
   * Al successo, ricarica la pagina per resettare lo stato dell'applicazione.
   */
  const handleLogout = async () => {
    try {
      await signOut(auth);
      // Ricarica la pagina per garantire un reset completo dello stato.
      window.location.assign('/');
    } catch (error) {
      console.error("Errore durante il logout:", error);
    }
  };

  /**
   * Funzione per determinare dinamicamente le classi CSS di un NavLink.
   * Evidenzia il link se la rotta corrente corrisponde a quella del link.
   * @param {{isActive: boolean}} props - Proprietà fornite da NavLink.
   * @returns {string} Le classi CSS da applicare.
   */
  const getNavLinkClass = ({ isActive }) => isActive ? 'nav-link fw-bold text-primary px-3' : 'nav-link fw-semibold text-muted px-3';

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow sticky-top border-bottom">
      <div className="container">
        {/* Logo e brand dell'applicazione */}
        <NavLink className="navbar-brand fw-bold fs-4" to="/"><i className="bi bi-cloud-sun-fill me-2 text-primary"></i>Wayther</NavLink>

        {/* Bottone per il toggle della navbar su schermi piccoli */}
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar"><span className="navbar-toggler-icon"></span></button>

        <div className="collapse navbar-collapse" id="mainNavbar">
          {/* Link di navigazione principali, centrati */}
          <ul className="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3">
            <li className="nav-item"><NavLink className={getNavLinkClass} to="/places">Destinazioni</NavLink></li>
            {/* Mostra il link "I Miei Itinerari" solo se l'utente è loggato */}
            {user && <li className="nav-item"><NavLink className={getNavLinkClass} to="/trips">I Miei Itinerari</NavLink></li>}
            {/* Mostra il link "Admin" solo se l'utente ha il ruolo 'admin' */}
            {user?.role === 'admin' && <li className="nav-item"><NavLink className={getNavLinkClass} to="/admin">Admin</NavLink></li>}
          </ul>

          {/* Sezione utente a destra */}
          <ul className="navbar-nav">
            {user ? (
              // Se l'utente è loggato, mostra un menu a tendina con il suo nome
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle d-flex align-items-center" href="#" id="navbarDropdown" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  <i className="bi bi-person-circle me-2 fs-5"></i>
                  {/* Accesso sicuro alla mail dell'utente con optional chaining (?) per evitare errori se l'oggetto user non è ancora definito */}
                  {user?.email}
                </a>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="navbarDropdown">
                  <li><NavLink className="dropdown-item" to="/profile">Profilo</NavLink></li>
                  <li><hr className="dropdown-divider" /></li>
                  <li><button className="dropdown-item text-danger" onClick={handleLogout}>Logout</button></li>
                </ul>
              </li>
            ) : (
              // Se l'utente non è loggato, mostra il pulsante di accesso
              <li className="nav-item"><NavLink className="btn btn-primary rounded-pill px-4" to="/login">Accedi</NavLink></li>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}