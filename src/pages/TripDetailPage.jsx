/**
 * @file src/pages/TripDetailPage.jsx
 * @description Pagina di dettaglio di un singolo itinerario.
 * Mostra le tappe del viaggio in una timeline, visualizza le previsioni meteo
 * per ogni tappa, e permette di aggiungere, visualizzare ed eliminare tappe.
 * Include una mappa interattiva per ogni tappa.
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import useDebounce from '../hooks/useDebounce';
import { searchPlaces } from '../api/nominatim';
import { fetchStops, createStop, clearStops, deleteStop } from '../features/stops/stopsSlice';
import { fetchWeatherForLocation } from '../features/weather/weatherSlice';
import { getWeatherInfo } from '../utils/weatherUtils';
import './TripDetailPage.css'; // Importazione degli stili specifici per la pagina.

/**
 * Componente per visualizzare le informazioni meteo per una data tappa.
 * Recupera i dati meteo dallo store Redux e li formatta in base alle preferenze dell'utente.
 * @param {{lat: number, lon: number, timestamp: string, type: 'arrival'|'departure'}} props
 */
function WeatherDisplay({ lat, lon, timestamp, type }) {
  const locationKey = `${lat},${lon}`;
  const weatherInfo = useSelector(state => state.weather.byLocation[locationKey]);
  const { user } = useSelector(state => state.auth);
  const preferences = user?.preferences || { unit: 'C', clock: '24h' };

  const icon = type === 'arrival' ? 'bi-box-arrow-in-right' : 'bi-box-arrow-right';
  const label = type === 'arrival' ? 'Arrivo' : 'Partenza';

  // Gestisce lo stato di caricamento.
  if (!weatherInfo || weatherInfo.status === 'loading') return <div className="d-flex justify-content-center align-items-center" style={{minHeight: 40}}><div className="spinner-border spinner-border-sm"></div></div>;
  // Gestisce lo stato di errore.
  if (weatherInfo.status === 'failed') return <div className="text-danger small text-center">{label}: Meteo non disp.</div>;

  if (weatherInfo.status === 'succeeded' && weatherInfo.data) {
    const targetDate = new Date(timestamp);
    // Trova l'indice temporale più vicino all'orario della tappa.
    const idx = weatherInfo.data.time.findIndex(t => new Date(t) >= targetDate);
    if (idx !== -1) {
      const w = getWeatherInfo(weatherInfo.data.weather_code[idx]);
      const tempC = weatherInfo.data.temperature_2m_celsius[idx];
      const tempF = weatherInfo.data.temperature_2m_fahrenheit[idx];
      const temp = preferences.unit === 'F' ? tempF : tempC;
      const tempUnit = preferences.unit === 'F' ? '°F' : '°C';
      const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: preferences.clock === '12h' };
      const formattedTime = new Date(timestamp).toLocaleTimeString('it-IT', timeOptions);

      return (
        <div className="d-inline-flex align-items-center justify-content-center text-center gap-3 w-100">
          <span className="d-inline-flex align-items-center gap-2"><i className={`bi ${icon} fs-5 text-muted`}></i><span className="fw-bold small">{formattedTime}</span></span>
          <span className="d-inline-flex align-items-center gap-2"><i className={`bi ${w.icon} fs-5`}></i><span className="small text-muted">{w.description}</span></span>
          <span className="fw-bold small">{Math.round(temp)}{tempUnit}</span>
        </div>
      );
    }
  }
  return <div className="text-muted small text-center">{label}: Dati non disponibili.</div>;
}

/**
 * Componente per visualizzare una mappa Leaflet centrata su una tappa.
 * @param {{lat: number, lon: number}} props - Le coordinate della mappa.
 */
function StopMap({ lat, lon }) {
    const mapRef = useRef(null);

    useEffect(() => {
        // Un piccolo timeout per assicurare che il DOM sia pronto.
        const timer = setTimeout(() => {
            // Inizializza la mappa solo se l'elemento esiste e non è già stata inizializzata.
            if (mapRef.current && window.L && !mapRef.current._leaflet_id) {
                const map = window.L.map(mapRef.current).setView([lat, lon], 13);
                window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '&copy; OpenStreetMap' }).addTo(map);
                window.L.marker([lat, lon]).addTo(map);
                map.invalidateSize(); // Corregge eventuali problemi di rendering delle tiles.
            }
        }, 100);
        // Pulisce il timer quando il componente viene smontato.
        return () => clearTimeout(timer);
    }, [lat, lon]);

    return <div ref={mapRef} style={{ height: '200px', width: '100%', borderRadius: '0.375rem' }}></div>;
}

/**
 * Componente che rappresenta una singola tappa nella timeline dell'itinerario.
 * @param {{stop: object, index: number, totalStops: number, onDelete: function}} props
 */
function TripStopItem({ stop, index, totalStops, onDelete }) {
  const arrivalDate = new Date(stop.etaISO);
  // Calcola l'orario di partenza sommando la durata della sosta.
  const departureDate = new Date(arrivalDate.getTime() + stop.stayHours * 60 * 60 * 1000);
  const departureISO = departureDate.toISOString();

  return (
    <div className="timeline-item">
      {/* Icona della timeline, che cambia per la prima e l'ultima tappa */}
      <div className="timeline-icon">
        <div className="icon-circle"><i className={`bi ${index === 0 ? 'bi-flag-fill' : index === totalStops - 1 ? 'bi-geo-alt-fill' : 'bi-geo-alt'}`}></i></div>
        <div className="icon-line"></div>
      </div>
      <div className="timeline-content">
        <div className="card shadow-sm">
          <div className="card-body p-4">
            <div className="trip-row">
              {/* Sezione sinistra: Dettagli della tappa */}
              <div className="trip-left">
                <h5 className="mb-1">{stop.placeName}</h5>
                <p className="mb-0 text-primary fw-bold">{arrivalDate.toLocaleString('it-IT', { dateStyle: 'full' })}</p>
                {stop.notes && <p className="mb-0 mt-2 fst-italic text-muted">"{stop.notes}"</p>}
              </div>
              {/* Sezione centrale: Meteo */}
              <div className="trip-center">
                <div className="vstack gap-2 align-items-center w-100">
                  <WeatherDisplay lat={stop.lat} lon={stop.lon} timestamp={stop.etaISO} type="arrival" />
                  {/* Mostra il meteo alla partenza solo se la sosta è maggiore di 0 ore */}
                  {stop.stayHours > 0 && (
                    <>
                      <div className="text-center py-1"><span className="badge rounded-pill bg-light text-dark fw-normal"><i className="bi bi-clock me-1"></i>Sosta di {stop.stayHours} ore</span></div>
                      <WeatherDisplay lat={stop.lat} lon={stop.lon} timestamp={departureISO} type="departure" />
                    </>
                  )}
                </div>
              </div>
              {/* Sezione destra: Azioni (elimina) */}
              <div className="trip-right">
                <button className="btn btn-outline-danger btn-sm border-0" onClick={onDelete} aria-label="Elimina tappa" title="Elimina tappa"><i className="bi bi-trash fs-5"></i></button>
              </div>
            </div>
            {/* Sezione Mappa */}
            <div className="mt-3 pt-3 border-top">
                <StopMap lat={stop.lat} lon={stop.lon} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Schema di validazione per il form di aggiunta tappa.
const stopSchema = z.object({etaDate: z.string().min(1, 'La data è richiesta.'), etaTime: z.string().min(1, "L'ora è richiesta."), stayHours: z.number().min(0).max(240), notes: z.string().max(300).optional()});

/**
 * Componente modale per aggiungere una nuova tappa all'itinerario.
 * @param {{isOpen: boolean, onClose: function, tripId: string}} props
 */
function AddStopModal({ isOpen, onClose, tripId }) {
    const dispatch = useDispatch();
    const [placeSearchTerm, setPlaceSearchTerm] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState(null);
    const debouncedPlaceSearchTerm = useDebounce(placeSearchTerm, 500);

    const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({resolver: zodResolver(stopSchema), defaultValues: { etaDate: '', etaTime: '', stayHours: 1, notes: '' }});

    useEffect(() => {
        const performSearch = async () => {
            if (debouncedPlaceSearchTerm && !selectedPlace) {
                setIsSearching(true);
                const results = await searchPlaces(debouncedPlaceSearchTerm);
                // Logica per rimuovere luoghi duplicati dalla ricerca.
                const uniquePlaces = [];
                const seen = new Set();
                for (const place of results) {
                    const normalized = place.display_name.split(',').map(p => p.trim()).filter(p => !/^\d+$/.test(p)).join(', ');
                    if (!seen.has(normalized)) { seen.add(normalized); uniquePlaces.push(place); }
                }
                setSearchResults(uniquePlaces);
                setIsSearching(false);
            } else { setSearchResults([]); }
        };
        performSearch();
    }, [debouncedPlaceSearchTerm, selectedPlace]);

    // Gestisce la selezione di un luogo dai risultati di ricerca.
    const handleSelectPlace = (place) => { setSelectedPlace(place); setPlaceSearchTerm(place.display_name); setSearchResults([]); };

    // Gestisce la sottomissione del form.
    const handleAddStop = async (data) => {
        if (!selectedPlace) { alert('Seleziona un luogo dalla ricerca.'); return; }
        const { etaDate, etaTime, stayHours, notes } = data;
        const etaISO = new Date(`${etaDate}T${etaTime}`).toISOString();
        const stopData = { placeId: selectedPlace.place_id, placeName: selectedPlace.display_name, lat: parseFloat(selectedPlace.lat), lon: parseFloat(selectedPlace.lon), etaISO, stayHours, notes };
        await dispatch(createStop({ tripId, stopData }));
        // Resetta il form e chiude la modale.
        reset();
        setSelectedPlace(null);
        setPlaceSearchTerm('');
        onClose();
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-backdrop fade show"></div>
            <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
                <div className="modal-dialog modal-lg">
                    <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">Aggiungi Nuova Tappa</h5>
              <button type="button" className="btn-close" onClick={onClose}></button>
            </div>
            <form onSubmit={handleSubmit(handleAddStop)} noValidate>
              <div className="modal-body">
                {/* Campo di Ricerca Luogo */}
                <div className="mb-3">
                  <label htmlFor="placeSearch" className="form-label">Cerca Destinazione</label>
                  <div className="dropdown">
                    <input
                      type="text"
                      id="placeSearch"
                      className="form-control"
                      placeholder="Inizia a digitare..."
                      value={placeSearchTerm}
                      onChange={(e) => {
                        setPlaceSearchTerm(e.target.value);
                        setSelectedPlace(null); // Resetta se l'utente modifica
                      }}
                      autoComplete="off"
                    />
                    {isSearching && <div className="spinner-border spinner-border-sm text-primary position-absolute top-50 end-0 me-2"></div>}

                    {searchResults.length > 0 && (
                      <ul className="dropdown-menu show position-absolute w-100">
                        {searchResults.map(place => (
                          <li key={place.place_id}>
                            <button className="dropdown-item" type="button" onClick={() => handleSelectPlace(place)}>
                              {place.display_name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>

                {/* Sezione Dettagli Tappa (visibile solo dopo aver selezionato un luogo) */}
                {selectedPlace && (
                  <>
                    <div className="row">
                      <div className="col-md-6 mb-3">
                        <label htmlFor="etaDate" className="form-label">Data di Arrivo (ETA)</label>
                        <input type="date" id="etaDate" className={`form-control ${errors.etaDate ? 'is-invalid' : ''}`} {...register('etaDate')} />
                        {errors.etaDate && <div className="invalid-feedback">{errors.etaDate.message}</div>}
                      </div>
                      <div className="col-md-6 mb-3">
                        <label htmlFor="etaTime" className="form-label">Ora di Arrivo (ETA)</label>
                        <input type="time" id="etaTime" className={`form-control ${errors.etaTime ? 'is-invalid' : ''}`} {...register('etaTime')} />
                        {errors.etaTime && <div className="invalid-feedback">{errors.etaTime.message}</div>}
                      </div>
                    </div>
                    <div className="mb-3">
                      <label htmlFor="stayHours" className="form-label">Durata Sosta (ore)</label>
                      <input type="number" id="stayHours" className={`form-control ${errors.stayHours ? 'is-invalid' : ''}`} {...register('stayHours', { valueAsNumber: true })} />
                      {errors.stayHours && <div className="invalid-feedback">{errors.stayHours.message}</div>}
                    </div>
                    <div className="mb-3">
                      <label htmlFor="notes" className="form-label">Note (opzionale)</label>
                      <textarea id="notes" className={`form-control ${errors.notes ? 'is-invalid' : ''}`} rows="2" {...register('notes')}></textarea>
                      {errors.notes && <div className="invalid-feedback">{errors.notes.message}</div>}
                    </div>
                  </>
                )}
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onClose}>Annulla</button>
                <button type="submit" className="btn btn-primary" disabled={!selectedPlace || isSubmitting}>
                  {isSubmitting ? 'Aggiunta...' : 'Aggiungi Tappa'}
                </button>
              </div>
            </form>
          </div>
                </div>
            </div>
        </>
    );
}

/**
 * Componente principale della pagina di dettaglio dell'itinerario.
 */
export default function TripDetailPage() {
  const { id: tripId } = useParams();
  const dispatch = useDispatch();
  const trip = useSelector(state => state.trips.items.find(t => t.id === tripId));
  const { items: stops, status, error } = useSelector(state => state.stops);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Ordina le tappe per data di arrivo (ETA). `useMemo` ottimizza le prestazioni.
  const sortedStops = useMemo(() => {
    if (!stops) return [];
    return [...stops].sort((a, b) => new Date(a.etaISO) - new Date(b.etaISO));
  }, [stops]);

  // Carica i dati meteo per ogni tappa quando l'elenco delle tappe ordinate cambia.
  useEffect(() => {
    if (sortedStops.length > 0) {
      sortedStops.forEach(stop => {
        dispatch(fetchWeatherForLocation({ lat: stop.lat, lon: stop.lon }));
      });
    }
  }, [sortedStops, dispatch]);

  // Carica le tappe dell'itinerario al montaggio del componente.
  useEffect(() => {
    if (tripId) dispatch(fetchStops(tripId));
    // Funzione di pulizia: svuota le tappe dallo store quando si lascia la pagina.
    return () => { dispatch(clearStops()); };
  }, [tripId, dispatch]);

  // Gestisce l'eliminazione di una tappa.
  const handleDeleteStop = (stopId) => {
    if (window.confirm('Sei sicuro di voler eliminare questa tappa?')) {
      dispatch(deleteStop({ tripId, stopId }));
    }
  };

  // Messaggio se l'itinerario non viene trovato.
  if (!trip && status !== 'loading') {
    return <div className="text-center mt-5"><h2>Itinerario non trovato</h2><Link to="/trips" className="btn btn-primary">Torna ai miei itinerari</Link></div>;
  }

  return (
    <>
      <div>
        {/* Intestazione con nome e note dell'itinerario */}
        <div className="mb-5">
          <h1 className="display-5 fw-bold">{trip?.name}</h1>
          <p className="text-muted fs-5">{trip?.notes || 'Nessuna nota per questo itinerario.'}</p>
        </div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="mb-0">Tappe dell'Itinerario</h3>
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}><i className="bi bi-plus-circle me-2"></i>Aggiungi Tappa</button>
        </div>

        {/* Gestione degli stati di caricamento ed errore */}
        {status === 'loading' && <div className="text-center"><div className="spinner-border"></div></div>}
        {status === 'failed' && <div className="alert alert-danger">Errore: {error}</div>}
        {status === 'succeeded' && sortedStops.length === 0 && <div className="text-center p-5 bg-light rounded"><i className="bi bi-geo-alt fs-1 text-muted"></i><h4 className="mt-3">Nessuna tappa aggiunta</h4><p className="text-muted">Aggiungi la tua prima tappa.</p></div>}
        {/* Renderizza la timeline se le tappe sono state caricate */}
        {status === 'succeeded' && sortedStops.length > 0 && (
          <div className="timeline">
            {sortedStops.map((stop, index) => (
              <TripStopItem
                key={stop.id}
                stop={stop}
                index={index}
                totalStops={sortedStops.length}
                onDelete={() => handleDeleteStop(stop.id)}
              />
            ))}
          </div>
        )}

        <AddStopModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          tripId={tripId}
        />
      </div>
    </>
  );
}