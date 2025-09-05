/**
 * @file src/pages/PlacesListPage.jsx
 * @description Pagina per l'esplorazione delle destinazioni.
 * Consente agli utenti di cercare luoghi tramite una barra di ricerca (con debounce)
 * o di visualizzare una lista di luoghi "in evidenza" se la ricerca è vuota.
 * I risultati vengono presentati in un layout a lista.
 */

import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import useDebounce from '../hooks/useDebounce';
import { fetchPlaces, fetchFeaturedPlaces } from '../features/places/placesSlice';

export default function PlacesListPage() {
  // Stato per il termine di ricerca inserito dall'utente.
  const [searchTerm, setSearchTerm] = useState('');
  // Hook `useDebounce` per ritardare l'esecuzione della ricerca,
  // evitando richieste API ad ogni tasto premuto.
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const dispatch = useDispatch();
  // Selettori Redux per accedere ai luoghi, allo stato di caricamento e agli errori.
  const { items: places, status, error } = useSelector(state => state.places);

  useEffect(() => {
    // Se c'è un termine di ricerca (debounced), esegue la ricerca.
    if (debouncedSearchTerm) {
      dispatch(fetchPlaces(debouncedSearchTerm));
    } else {
      // Altrimenti, carica i luoghi suggeriti.
      dispatch(fetchFeaturedPlaces());
    }
    // Questo effetto si attiva quando `debouncedSearchTerm` cambia.
  }, [debouncedSearchTerm, dispatch]);

  return (
    <div>
      {/* Sezione di intestazione e barra di ricerca */}
      <div className="text-center mb-5">
        <h1 className="display-5 fw-bold">Esplora Destinazioni</h1>
        <p className="lead text-muted">Trova il luogo perfetto per il tuo prossimo viaggio.</p>
        <div className="row justify-content-center">
            <div className="col-lg-6">
                <div className="input-group input-group-lg shadow-sm">
                    <span className="input-group-text bg-white border-end-0"><i className="bi bi-search"></i></span>
                    <input
                        type="text"
                        className="form-control border-start-0"
                        placeholder="Cerca una destinazione (es. Roma)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>
        </div>
      </div>

      {/* Titolo dinamico che riflette la ricerca corrente o i suggeriti */}
      <h4 className="mb-4 fw-bold">
        {debouncedSearchTerm ? `Risultati per "${debouncedSearchTerm}"` : 'Suggeriti per te'}
      </h4>

      {/* Gestione degli stati di caricamento ed errore */}
      {status === 'loading' && <div className="text-center mt-5"><div className="spinner-border text-primary"></div></div>}
      {status === 'failed' && <div className="alert alert-danger mt-4">Errore: {error}</div>}

      {/* Visualizzazione dei risultati */}
      {status === 'succeeded' && places.length > 0 ? (
        // Layout a lista per i luoghi trovati
        <div className="list-group shadow-sm">
          {places.map(place => {
            // Usa `place.id` o `place.place_id` per garantire una chiave univoca.
            const placeId = place.id || place.place_id;
            return (
              <Link to={`/place/${placeId}`} className="list-group-item list-group-item-action p-3" key={placeId}>
                <div className="d-flex align-items-center">
                  <div className="me-3">
                    <i className="bi bi-geo-alt-fill fs-4 text-primary"></i>
                  </div>
                  <div className="flex-grow-1">
                    <h5 className="mb-1">{place.name}</h5>
                    <p className="mb-0 text-muted">{place.country}</p>
                  </div>
                  <div className="ms-auto">
                    <i className="bi bi-chevron-right fs-5 text-muted"></i>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : status !== 'loading' && (
        // Messaggio mostrato quando non ci sono risultati
        <div className="text-center p-5 bg-light rounded mt-4">
          <i className="bi bi-compass fs-1 text-muted"></i>
          <h5 className="mt-3">
            {debouncedSearchTerm ? `Nessun risultato trovato.` : 'Nessuna destinazione suggerita al momento.'}
          </h5>
          <p className="text-muted">
            {debouncedSearchTerm ? 'Prova con un termine di ricerca diverso.' : 'L\'amministratore può aggiungere nuove destinazioni dal suo pannello.'}
          </p>
        </div>
      )}
    </div>
  );
}