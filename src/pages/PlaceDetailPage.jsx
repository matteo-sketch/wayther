/**
 * @file src/pages/PlaceDetailPage.jsx
 * @description Pagina che mostra i dettagli di un luogo specifico, incluse le previsioni
 * meteo orarie per quella località.
 */

import React, { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';

// Importiamo le azioni Redux per ottenere i dati meteo e pulire la cache.
import { fetchWeatherForLocation, clearWeatherCache } from '../features/weather/weatherSlice';
// Importiamo la funzione di utilità per interpretare i codici meteo.
import { getWeatherInfo } from '../utils/weatherUtils';

export default function PlaceDetailPage() {
  // Otteniamo l'ID del luogo dai parametri dell'URL (es. /place/12345).
  const { id } = useParams();
  const dispatch = useDispatch();

  // Selezioniamo i dati del luogo specifico dallo store Redux, cercando nell'array `items`
  // dello slice `places`.
  const place = useSelector(state =>
    state.places.items.find(p => p.id.toString() === id)
  );

  // Estraiamo l'utente e le sue preferenze (unità di misura e formato orario) dallo store.
  const { user } = useSelector(state => state.auth);
  const preferences = user?.preferences || { unit: 'C', clock: '24h' };

  // Creiamo una chiave univoca per la località (lat,lon) per accedere ai dati meteo in cache.
  // Questo permette di non dover riscaricare i dati se già presenti.
  const locationKey = place ? `${place.lat},${place.lon}` : null;
  const weatherInfo = useSelector(state => locationKey ? state.weather.byLocation[locationKey] : null);

  // Effetto che si attiva quando l'ID del luogo, l'oggetto 'place' o 'dispatch' cambiano.
  useEffect(() => {
    // Se abbiamo le coordinate del luogo, avviamo il download dei dati meteo.
    if (place?.lat && place?.lon) {
      dispatch(fetchWeatherForLocation({ lat: place.lat, lon: place.lon }));
    }
    // Funzione di pulizia: quando il componente viene smontato, puliamo la cache meteo.
    // Questo assicura che alla prossima visita di una pagina di dettaglio, i dati
    // vengano ricaricati per essere sempre aggiornati.
    return () => {
      dispatch(clearWeatherCache());
    };
  }, [id, place, dispatch]); // Dipendenze dell'effetto.

  // Se il luogo non viene trovato nello store, mostriamo un messaggio di errore.
  if (!place) {
    return (
      <div className="text-center mt-5">
        <h2>Destinazione non trovata</h2>
        <p>La destinazione che stai cercando potrebbe non essere più disponibile. Prova a cercarla di nuovo.</p>
        <Link to="/places" className="btn btn-primary">Torna alla ricerca</Link>
      </div>
    );
  }

  // Renderizzazione del componente.
  return (
    <div>
      {/* Sezione di intestazione con il nome e il paese del luogo. */}
      <div className="mb-4">
        <h1 className="display-5 fw-bold">{place.name.split(',')[0]}</h1>
        <p className="text-muted fs-5">{place.country}</p>
        <p>{place.name}</p>
      </div>

      {/* Card contenente le previsioni meteo. */}
      <div className="card shadow-sm">
        <div className="card-header"><h4 className="mb-0">Previsioni Meteo Orarie</h4></div>
        <div className="card-body">
          {/* Gestione degli stati della richiesta meteo */}
          {!weatherInfo || weatherInfo.status === 'loading' && <div className="text-center p-4"><div className="spinner-border text-primary"></div></div>}
          {weatherInfo?.status === 'failed' && <div className="alert alert-danger">Errore: {weatherInfo.error}</div>}

          {/* Se i dati sono stati caricati con successo, renderizziamo la tabella */}
          {weatherInfo?.status === 'succeeded' && weatherInfo.data && (
            <div className="table-responsive">
              <table className="table table-striped table-hover">
                <thead>
                  <tr>
                    <th scope="col">Ora</th>
                    <th scope="col">Meteo</th>
                    <th scope="col">Temperatura</th>
                    <th scope="col">Precipitazioni</th>
                  </tr>
                </thead>
                <tbody>
                  {/* Iteriamo sulle prime 24 ore di previsione disponibili */}
                  {weatherInfo.data.time.slice(0, 24).map((time, index) => {
                    // Per ogni ora, calcoliamo le informazioni necessarie
                    const info = getWeatherInfo(weatherInfo.data.weather_code[index]);
                    const tempC = weatherInfo.data.temperature_2m_celsius[index];
                    const tempF = weatherInfo.data.temperature_2m_fahrenheit[index];
                    // Selezioniamo la temperatura in base alle preferenze dell'utente
                    const temp = preferences.unit === 'F' ? tempF : tempC;
                    const tempUnit = preferences.unit === 'F' ? '°F' : '°C';
                    // Formattiamo l'ora in base alle preferenze dell'utente (12h o 24h)
                    const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: preferences.clock === '12h' };

                    // Se la temperatura non è definita per questa ora, non renderizziamo la riga
                    if (temp === undefined) return null;

                    return (
                      <tr key={time}>
                        <td>{new Date(time).toLocaleTimeString('it-IT', timeOptions)}</td>
                        <td><i className={`bi ${info.icon} me-2 fs-4 align-middle`}></i>{info.description}</td>
                        <td>{Math.round(temp)}{tempUnit}</td>
                        <td>{weatherInfo.data.precipitation_probability[index]}%</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}