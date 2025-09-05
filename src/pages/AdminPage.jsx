/**
 * @file src/pages/AdminPage.jsx
 * @description Pagina di amministrazione per la gestione delle "destinazioni suggerite".
 * Consente a un utente con ruolo 'admin' di cercare luoghi, aggiungerli alla lista
 * dei suggeriti e rimuoverli. I suggeriti vengono salvati su Firestore.
 */

import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../firebase/config';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { searchPlaces } from '../api/nominatim'; // API per la ricerca di luoghi.
import useDebounce from '../hooks/useDebounce'; // Hook per ritardare la ricerca.

export default function AdminPage() {
  // Stato per memorizzare la lista dei luoghi suggeriti attualmente salvati su Firestore.
  const [featured, setFeatured] = useState([]);
  // Stato per il caricamento dei dati (idle, loading, succeeded).
  const [status, setStatus] = useState('idle');
  // Stato per il termine di ricerca inserito dall'utente.
  const [searchTerm, setSearchTerm] = useState('');
  // Stato per i risultati della ricerca da Nominatim.
  const [searchResults, setSearchResults] = useState([]);
  // Stato per indicare se una ricerca è in corso.
  const [isSearching, setIsSearching] = useState(false);
  // Applichiamo il debounce al termine di ricerca per evitare troppe chiamate API.
  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  /**
   * Utilizziamo `useMemo` per creare un Set contenente gli ID di tutti i luoghi
   * già presenti tra i suggeriti. Un Set offre una ricerca (metodo `.has()`)
   * molto più performante (O(1)) rispetto a un `.find()` su un array (O(n)).
   * Questo è utile per controllare rapidamente se un luogo è già stato aggiunto.
   * Il Set viene ricalcolato solo quando la lista `featured` cambia.
   */
  const featuredPlaceIds = useMemo(() => new Set(featured.map(p => p.place_id)), [featured]);

  // Riferimento alla collezione 'featured_places' in Firestore.
  const featuredCollectionRef = collection(db, 'featured_places');

  // Funzione per recuperare la lista dei suggeriti da Firestore.
  const getFeatured = async () => {
    setStatus('loading');
    const data = await getDocs(featuredCollectionRef);
    // Mappiamo i documenti per includere l'ID del documento e i dati.
    setFeatured(data.docs.map(doc => ({ ...doc.data(), id: doc.id })));
    setStatus('succeeded');
  };

  // Effetto per caricare i suggeriti al primo montaggio del componente.
  useEffect(() => {
    getFeatured();
  }, []); // L'array vuoto assicura che venga eseguito solo una volta.

  // Effetto che si attiva quando il termine di ricerca "deboncato" cambia.
  useEffect(() => {
    const performSearch = async () => {
      if (debouncedSearchTerm) {
        setIsSearching(true);
        const results = await searchPlaces(debouncedSearchTerm);
        // Logica per rimuovere duplicati dai risultati di Nominatim basati sul nome visualizzato.
        const uniquePlaces = [];
        const seen = new Set();
        for (const place of results) {
          // Normalizziamo il nome per renderlo più consistente.
          const normalized = place.display_name.split(',').map(p => p.trim()).filter(p => !/^\d+$/.test(p)).join(', ');
          if (!seen.has(normalized)) {
            seen.add(normalized);
            uniquePlaces.push(place);
          }
        }
        setSearchResults(uniquePlaces);
        setIsSearching(false);
      } else {
        setSearchResults([]);
      }
    };
    performSearch();
  }, [debouncedSearchTerm]);

  // Funzione per aggiungere un nuovo luogo suggerito.
  const addFeatured = async (place) => {
    // Controllo di sicurezza per prevenire l'aggiunta di duplicati.
    // Utilizziamo il Set `featuredPlaceIds` per un controllo efficiente.
    if (featuredPlaceIds.has(place.place_id)) {
        alert("Questo luogo è già presente nella lista dei suggeriti.");
        return;
    }

    // Creiamo un oggetto con i dati del luogo da salvare su Firestore.
    const placeData = {
        name: place.display_name,
        lat: parseFloat(place.lat),
        lon: parseFloat(place.lon),
        country: place.address?.country || 'N/A',
        place_id: place.place_id, // L'ID univoco da Nominatim.
    };
    await addDoc(featuredCollectionRef, placeData);
    getFeatured(); // Ricarichiamo la lista per mostrare il nuovo elemento.
  };

  // Funzione per eliminare un luogo suggerito.
  const deleteFeatured = async (id) => {
    // Chiediamo conferma all'utente prima di procedere.
    if (window.confirm("Sei sicuro di voler rimuovere questo suggerito?")) {
        const placeDoc = doc(db, 'featured_places', id);
        await deleteDoc(placeDoc);
        getFeatured(); // Ricarichiamo la lista.
    }
  };

  return (
    <div>
      <h1 className="mb-4">Gestione Destinazioni Suggerite</h1>
      <div className="row g-5">
        {/* Colonna per aggiungere nuovi suggeriti */}
        <div className="col-lg-6">
          <h4>Aggiungi Suggerito</h4>
          <div className="card shadow-sm">
            <div className="card-body">
              <input type="text" className="form-control" placeholder="Cerca un luogo da aggiungere..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
              {isSearching && <div className="text-center my-3"><div className="spinner-border spinner-border-sm"></div></div>}
              {searchResults.length > 0 && (
                <ul className="list-group mt-3">
                  {searchResults.map(place => {
                    // Controlliamo se il luogo nei risultati è già tra i suggeriti.
                    const isAlreadyFeatured = featuredPlaceIds.has(place.place_id);
                    return (
                        <li className="list-group-item d-flex justify-content-between align-items-center" key={place.place_id}>
                        {place.display_name}
                        {/* Disabilitiamo il pulsante 'Aggiungi' se il luogo è già presente. */}
                        <button
                            className={`btn btn-sm ${isAlreadyFeatured ? 'btn-success' : 'btn-outline-success'}`}
                            onClick={() => addFeatured(place)}
                            disabled={isAlreadyFeatured}
                        >
                            {isAlreadyFeatured ? 'Aggiunto' : 'Aggiungi'}
                        </button>
                        </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </div>
        {/* Colonna per visualizzare e rimuovere i suggeriti attuali */}
        <div className="col-lg-6">
          <h4>Suggeriti Attuali</h4>
          <div className="card shadow-sm">
            <div className="card-body">
              {status === 'loading' && <div className="text-center"><div className="spinner-border"></div></div>}
              {status === 'succeeded' && (
                <ul className="list-group">
                  {featured.map(place => (
                    <li className="list-group-item d-flex justify-content-between align-items-center" key={place.id}>
                      {place.name}
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteFeatured(place.id)}>Rimuovi</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}