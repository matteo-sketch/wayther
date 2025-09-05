/**
 * @file src/App.jsx
 * @description Componente radice dell'applicazione.
 * Configura il routing principale, gestisce lo stato di autenticazione globale
 * e protegge le rotte sensibili. Utilizza Redux per la gestione dello stato
 * e React Router per la navigazione.
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Provider, useSelector } from 'react-redux';
import { store } from './app/store';
import { useAuth } from './hooks/useAuth';

// Importazione dei layout e delle pagine dell'applicazione.
import Layout from './components/layout/Layout';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import PlacesListPage from './pages/PlacesListPage';
import PlaceDetailPage from './pages/PlaceDetailPage';
import TripsListPage from './pages/TripsListPage';
import TripDetailPage from './pages/TripDetailPage';
import AdminPage from './pages/AdminPage';
import ProfilePage from './pages/ProfilePage';

// Importazione dei componenti per la gestione delle rotte protette.
import ProtectedRoute from './routes/ProtectedRoute';
import AdminRoute from './routes/AdminRoute';

/**
 * Componente wrapper che gestisce lo stato di caricamento dell'autenticazione.
 * Mostra uno spinner di caricamento finché lo stato di autenticazione non è
 * stato verificato, garantendo che l'app non mostri contenuti errati.
 * @param {{children: React.ReactNode}} props - I componenti figli da renderizzare una volta che l'autenticazione è pronta.
 * @returns {React.ReactElement} Il componente di caricamento o i figli.
 */
function AuthWrapper({ children }) {
  // Hook per inizializzare il listener dello stato di autenticazione di Firebase.
  useAuth();
  // Selettore Redux per verificare se il controllo dell'autenticazione è completato.
  const { authReady } = useSelector(state => state.auth);

  // Se il controllo non è ancora pronto, mostra un indicatore di caricamento globale.
  if (!authReady) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ height: '100vh' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  // Una volta pronto, renderizza i componenti figli.
  return children;
}

/**
 * Componente principale dell'applicazione.
 * Inizializza il Provider di Redux per rendere lo store disponibile a tutta l'app.
 * Contiene il Router e la definizione di tutte le rotte.
 * @returns {React.ReactElement} L'applicazione completa.
 */
export default function App() {
  return (
    // Il Provider rende lo store Redux accessibile a tutti i componenti discendenti.
    <Provider store={store}>
      <BrowserRouter>
        {/* AuthWrapper garantisce che le rotte vengano renderizzate solo dopo il controllo auth. */}
        <AuthWrapper>
          <Routes>
            {/* Tutte le pagine sono renderizzate all'interno di un Layout comune (es. con Navbar e Footer). */}
            <Route path="/" element={<Layout />}>
              {/* --- Rotte Pubbliche --- */}
              <Route index element={<HomePage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="places" element={<PlacesListPage />} />
              <Route path="place/:id" element={<PlaceDetailPage />} />

              {/* --- Rotte Protette per Utenti Loggati --- */}
              {/* Il componente ProtectedRoute impedisce l'accesso a utenti non autenticati. */}
              <Route path="trips" element={<ProtectedRoute><TripsListPage /></ProtectedRoute>} />
              <Route path="trip/:id" element={<ProtectedRoute><TripDetailPage /></ProtectedRoute>} />
              <Route path="profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

              {/* --- Rotte Protette per Amministratori --- */}
              {/* Il componente AdminRoute impedisce l'accesso a utenti che non hanno il ruolo 'admin'. */}
              <Route path="admin" element={<AdminRoute><AdminPage /></AdminRoute>} />
            </Route>
          </Routes>
        </AuthWrapper>
      </BrowserRouter>
    </Provider>
  );
}