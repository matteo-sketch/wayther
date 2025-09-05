/**
 * @file src/pages/HomePage.jsx
 * @description Pagina principale (landing page) dell'applicazione.
 * Mostra una presentazione delle funzionalità principali, destinazioni suggerite,
 * testimonianze e inviti all'azione (Call to Action).
 * Utilizza componenti riutilizzabili e hook personalizzati per le animazioni.
 */

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { fetchFeaturedPlaces } from '../features/places/placesSlice';
import './HomePage.css'; // Importazione del foglio di stile specifico per la pagina.

// --- Sezione Hook Personalizzati ---

/**
 * Hook per creare un'animazione "effetto macchina da scrivere" (typewriter).
 * @param {string} text - Il testo completo da animare.
 * @param {number} speed - La velocità di battitura in millisecondi.
 * @returns {string} Il testo visualizzato, che cresce un carattere alla volta.
 */
function useTypewriter(text, speed = 80) {
    const [displayText, setDisplayText] = useState('');

    useEffect(() => {
        let i = 0;
        const typingInterval = setInterval(() => {
            if (i < text.length) {
                setDisplayText(text.substring(0, i + 1));
                i++;
            } else {
                clearInterval(typingInterval);
            }
        }, speed);

        // Funzione di pulizia per fermare l'intervallo se il componente viene smontato.
        return () => clearInterval(typingInterval);
    }, [text, speed]);

    return displayText;
}

/**
 * Hook per animazioni "scroll reveal", che rendono visibile un elemento
 * quando entra nell'area visibile dello schermo (viewport).
 * @param {object} options - Opzioni per l'IntersectionObserver (es. `threshold`).
 * @returns {[React.RefObject, boolean]} Una tupla contenente il `ref` da assegnare
 * all'elemento JSX e uno stato booleano `isVisible`.
 */
const useScrollReveal = (options = { threshold: 0.1 }) => {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            // Se l'elemento è intersecante (visibile), aggiorniamo lo stato.
            if (entry.isIntersecting) {
                setIsVisible(true);
                // Una volta visibile, smettiamo di osservarlo per ottimizzare le prestazioni.
                if (ref.current) {
                    observer.unobserve(ref.current);
                }
            }
        }, options);

        if (ref.current) {
            observer.observe(ref.current);
        }

        // Funzione di pulizia per disconnettere l'observer.
        return () => {
            if (observer) {
                 observer.disconnect();
            }
        };
    }, [options]);

    return [ref, isVisible];
};

// --- Sezione Componenti Riutilizzabili ---

/**
 * Card per visualizzare un luogo suggerito.
 * @param {{place: object}} props - Proprietà del componente, include l'oggetto 'place'.
 */
function FeaturedPlaceCard({ place }) {
  const placeId = place.id || place.place_id;
  const [ref, isVisible] = useScrollReveal({ threshold: 0.2 });

  return (
    <div ref={ref} className={`col transform-transition ${isVisible ? 'fade-in-up' : 'opacity-0'}`}>
      <Link to={`/place/${placeId}`} className="card h-100 text-decoration-none border-0 card-feature-no-img shadow-sm">
        <div className="card-body p-5 text-center">
            <i className="bi bi-geo-alt-fill display-1 text-primary mb-3 d-block card-icon-float"></i>
            <h5 className="card-title fw-bold fs-4 mb-1">{place.name.split(',')[0]}</h5>
            <p className="card-text text-muted">{place.country}</p>
        </div>
      </Link>
    </div>
  );
}

/**
 * Card generica per una funzionalità principale.
 * @param {{icon: string, title: string, description: string, delay: number}} props
 */
const FeatureCard = ({ icon, title, description, delay = 0 }) => {
    const [ref, isVisible] = useScrollReveal({ threshold: 0.3 });
    return (
        <div ref={ref} className={`col-lg-4 mb-4 mb-lg-0 transform-transition ${isVisible ? 'fade-in-up' : 'opacity-0'}`} style={{ transitionDelay: `${delay}ms` }}>
            <div className="feature-card bg-white border rounded-3 h-100 p-5 text-center">
                <div className="icon-wrapper mb-4">
                    <i className={`bi ${icon} fs-2 text-primary`}></i>
                </div>
                <h3 className="fw-bold h5 mt-3">{title}</h3>
                <p className="text-muted">{description}</p>
            </div>
        </div>
    );
};

/**
 * Componente per un passo nella sezione "Come Funziona" (Timeline).
 * @param {{step: number, title: string, description: string}} props
 */
const HowItWorksStep = ({ step, title, description }) => {
    const [ref, isVisible] = useScrollReveal({ threshold: 0.3 });
    return (
        <div ref={ref} className={`timeline-item d-flex mb-5 transform-transition ${isVisible ? 'fade-in' : 'opacity-0'}`}>
            <div className="timeline-icon me-4">
                <div className="step-number">{step}</div>
            </div>
            <div className="timeline-content">
                <h3 className="fw-bold h4 mb-2">{title}</h3>
                <p className="text-muted lead">{description}</p>
            </div>
        </div>
    );
};

/**
 * Componente per una funzionalità avanzata.
 * @param {{icon: string, title: string, description: string}} props
 */
const AdvancedFeature = ({ icon, title, description }) => {
     const [ref, isVisible] = useScrollReveal({ threshold: 0.2 });
    return (
        <div ref={ref} className={`col-md-6 col-lg-4 mb-4 transform-transition ${isVisible ? 'fade-in-up' : 'opacity-0'}`}>
            <div className="d-flex align-items-start">
                <div className="advanced-icon-wrapper me-3">
                     <i className={`bi ${icon} fs-4 text-primary`}></i>
                </div>
                <div>
                    <h5 className="fw-bold">{title}</h5>
                    <p className="text-muted">{description}</p>
                </div>
            </div>
        </div>
    );
};


/**
 * Card per una testimonianza.
 * @param {{name: string, text: string}} props
 */
const TestimonialCard = ({ name, text }) => {
    const [ref, isVisible] = useScrollReveal();
    return (
        <div ref={ref} className={`col-md-4 transform-transition ${isVisible ? 'fade-in-up' : 'opacity-0'}`}>
            <div className="card h-100 shadow-sm border-light">
                <div className="card-body p-4">
                    <i className="bi bi-quote fs-1 text-primary"></i>
                    <p className="fst-italic lead">"{text}"</p>
                    <p className="fw-bold text-muted mb-0">- {name}</p>
                </div>
            </div>
        </div>
    );
};


/**
 * Componente per il footer della pagina.
 */
const Footer = () => {
    return (
        <footer className="footer-modern mt-5 pt-5 pb-4 border-top bg-light">
            <div className="container">
                <div className="row">
                    {/* Colonne del footer con link e informazioni */}
                    <div className="col-lg-4 mb-4">
                        <h4 className="fw-bolder text-dark mb-3">Wayther</h4>
                        <p className="text-muted pe-lg-5">
                            La piattaforma definitiva per la pianificazione di viaggi intelligenti, combinando itinerari dettagliati con previsioni meteo precise.
                        </p>
                        <p className="text-muted mt-4">
                            <i className="bi bi-envelope-fill me-2"></i> support@wayther.it
                        </p>
                    </div>
                    <div className="col-md-4 col-lg-2 mb-4 offset-lg-1">
                        <h6 className="fw-bold text-dark mb-3">Azienda</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2"><a href="#" className="footer-link">Chi Siamo</a></li>
                            <li className="mb-2"><a href="#" className="footer-link">Blog</a></li>
                             <li className="mb-2"><Link to="/trips" className="footer-link">I Miei Viaggi</Link></li>
                        </ul>
                    </div>
                    <div className="col-md-4 col-lg-2 mb-4">
                        <h6 className="fw-bold text-dark mb-3">Risorse</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2"><a href="#" className="footer-link">FAQ</a></li>
                            <li className="mb-2"><a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer" className="footer-link">Dati Meteo (Open-Meteo)</a></li>
                            <li className="mb-2"><a href="https://nominatim.org/" target="_blank" rel="noopener noreferrer" className="footer-link">Geocoding (Nominatim)</a></li>
                        </ul>
                    </div>
                    <div className="col-md-4 col-lg-3 mb-4">
                        <h6 className="fw-bold text-dark mb-3">Legale</h6>
                        <ul className="list-unstyled">
                            <li className="mb-2"><a href="#" className="footer-link">Termini di Servizio</a></li>
                            <li className="mb-2"><a href="#" className="footer-link">Privacy Policy</a></li>
                        </ul>
                        <div className="d-flex gap-3 mt-4">
                            {/* Icone social */}
                            <a href="#" className="footer-social-icon" aria-label="Facebook"><i className="bi bi-facebook"></i></a>
                            <a href="#" className="footer-social-icon" aria-label="Twitter"><i className="bi bi-twitter"></i></a>
                            <a href="#" className="footer-social-icon" aria-label="Instagram"><i className="bi bi-instagram"></i></a>
                            <a href="#" className="footer-social-icon" aria-label="LinkedIn"><i className="bi bi-linkedin"></i></a>
                        </div>
                    </div>
                </div>
                <hr className="my-4" />
                <div className="text-center text-muted small">
                    <p>© {new Date().getFullYear()} Wayther. Tutti i diritti riservati. Powered by React 19 & Firebase.</p>
                </div>
            </div>
        </footer>
    );
};


// --- Componente Principale HomePage ---

export default function HomePage() {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  // Selezioniamo i luoghi in evidenza e il loro stato di caricamento dallo store.
  const { items: featuredItems, status: featuredStatus } = useSelector(state => state.places);

  // Applichiamo l'hook per l'effetto "typewriter" al titolo principale.
  const animatedTitle = useTypewriter("Pianificazione Intelligente. Meteo Preciso.");

  useEffect(() => {
    // Carichiamo i dati dei luoghi in evidenza solo se non sono già stati caricati.
    // Questo evita richieste di rete non necessarie.
    if (featuredStatus === 'idle' || (featuredItems && featuredItems.length === 0)) {
        dispatch(fetchFeaturedPlaces());
    }
  }, [dispatch, featuredStatus, featuredItems]);

  // Utilizziamo `useMemo` per i dati delle testimonianze per evitare che vengano
  // ricalcolati ad ogni render, ottimizzando le prestazioni.
  const testimonials = useMemo(() => [
    { name: "Matteo Postella", text: "Incredibile come riesca a prevedere il meteo nel momento esatto del mio arrivo (ETA). Indispensabile." },
    { name: "Maria Pia Monterossi", text: "L'interfaccia è così pulita e intuitiva. Ho organizzato un viaggio multi-tappa complesso in pochi minuti." },
    { name: "Roberto cristofaro", text: "Non pianifico più road trip senza Wayther. Risparmio tempo e evito brutte sorprese climatiche." },
  ], []);

  return (
    <>
      {/* Sezione Eroe (Hero) */}
      <div className="hero-section-minimal p-5 mb-5">
        <div className="container py-5 text-center">
          <h1 className="display-3 fw-bolder mb-4">
            {animatedTitle}
            <span className="typewriter-cursor"></span>
          </h1>
          <p className="fs-4 col-md-8 mx-auto mb-5">
            Pianifica viaggi multi-tappa complessi definendo l'orario di arrivo (ETA) per ogni destinazione e visualizza previsioni meteo orarie precise.
          </p>
          <Link to="/trips" className="btn btn-primary btn-lg px-5 shadow">
            Inizia a Pianificare Gratis
          </Link>
        </div>
      </div>

      <div className="container">

        {/* Sezione delle Caratteristiche Principali */}
        <section className="mb-5 py-5">
            <h2 className="text-center display-5 fw-bold mb-5">Il Tuo Pianificatore di Viaggi Intelligente</h2>
            <div className="row g-4">
                <FeatureCard
                    icon="bi-clock-fill"
                    title="Pianificazione basata sull'ETA"
                    description="Definisci l'ora esatta di arrivo (ETA) e la durata della sosta per ogni tappa. L'itinerario si adatta al tuo ritmo."
                    delay={0}
                />
                <FeatureCard
                    icon="bi-cloud-sun-fill"
                    title="Meteo Orario (Open-Meteo)"
                    description="Previsioni iperlocali basate sul tuo ETA esatto, non solo sulla giornata. Integrazione diretta con Open-Meteo."
                    delay={150}
                />
                <FeatureCard
                    icon="bi-signpost-split-fill"
                    title="Gestione Multi-Tappa (CRUD)"
                    description="Crea, visualizza, modifica ed elimina itinerari complessi in modo intuitivo sulla nostra SPA (React 19)."
                    delay={300}
                />
            </div>
        </section>

        {/* Sezione "Come Funziona" con la timeline */}
        <section className="py-5 my-5 border-top border-bottom">
                <h2 className="text-center display-5 fw-bold mb-5">Pianifica in 3 Semplici Passi</h2>
                <div className="timeline-container">
                    <HowItWorksStep
                        step={1}
                        title="Crea l'Itinerario"
                        description="Inserisci le date principali e dai un nome alla tua avventura. I dati sono salvati in sicurezza su Cloud Firestore."
                    />
                    <HowItWorksStep
                        step={2}
                        title="Aggiungi Tappe e ETA"
                        description="Cerca destinazioni (con autocompletamento Nominatim) e specifica l'orario di arrivo (ETA) e la durata della sosta per ciascuna."
                    />
                    <HowItWorksStep
                        step={3}
                        title="Controlla il Meteo e Parti"
                        description="Wayther recupera automaticamente le previsioni meteo orarie per l'ora esatta del tuo arrivo in ogni località."
                    />
                </div>
        </section>

        {/* Sezione delle Funzionalità Avanzate */}
        <section className="py-5 my-5">
            <h2 className="text-center display-5 fw-bold mb-5">Potente e Personalizzabile</h2>
            <div className="row">
                <AdvancedFeature
                    icon="bi-sliders"
                    title="Preferenze Utente"
                    description="Personalizza la tua esperienza: scegli unità di temperatura (°C/°F), formato orologio (12/24h) e lingua."
                />
                <AdvancedFeature
                    icon="bi-search"
                    title="Ricerca Integrata (Nominatim)"
                    description="Trova facilmente destinazioni e punti di interesse grazie all'autocompletamento basato su OpenStreetMap."
                />
                 <AdvancedFeature
                    icon="bi-shield-lock-fill"
                    title="Autenticazione Sicura (Firebase)"
                    description="Sistema di registrazione e login sicuro gestito da Firebase Authentication, con supporto per ruoli utente e admin."
                />
                <AdvancedFeature
                    icon="bi-card-checklist"
                    title="Validazione Form Avanzata"
                    description="Esperienza utente fluida con validazione in tempo reale e feedback chiari grazie a React Hook Form e Zod."
                />
                <AdvancedFeature
                    icon="bi-phone-fill"
                    title="Design Responsive (Bootstrap 5)"
                    description="Un'interfaccia utente moderna e responsive, progettata per funzionare perfettamente su tutti i dispositivi."
                />
                 <AdvancedFeature
                    icon="bi-speedometer2"
                    title="Gestione Stato Efficiente"
                    description="Prestazioni ottimali e gestione prevedibile dello stato dell'applicazione (incluse operazioni asincrone) grazie a Redux Toolkit."
                />
            </div>
        </section>


        {/* Sezione delle Destinazioni Suggerite */}
        <section className="py-5 my-5 border-top">
            <h2 className="pb-2 mb-4 display-5 fw-bold">Destinazioni in Evidenza</h2>
            {featuredStatus === 'loading' && <div className="text-center"><div className="spinner-border text-primary" role="status"></div></div>}
            {featuredStatus === 'failed' && <div className="alert alert-danger">Errore nel caricamento delle destinazioni.</div>}
            {featuredStatus === 'succeeded' && featuredItems && featuredItems.length > 0 && (
              <div className="row row-cols-1 row-cols-md-2 row-cols-lg-4 g-4">
                {featuredItems.slice(0, 4).map(place => (
                  <FeaturedPlaceCard key={place.id || place.place_id} place={place} />
                ))}
              </div>
            )}
            {featuredStatus === 'succeeded' && (!featuredItems || featuredItems.length === 0) && (
                <div className="alert alert-info text-center">
                    Nessuna destinazione in evidenza al momento.
                </div>
            )}
        </section>

        {/* Sezione Testimonianze */}
        <section className="py-5 my-5 bg-light rounded-3">
            <div className="container p-5">
                <h2 className="text-center display-6 fw-bold mb-5">Amato dai Viaggiatori Moderni</h2>
                <div className="row g-4">
                    {testimonials.map((testimonial, index) => (
                        <TestimonialCard key={index} {...testimonial} />
                    ))}
                </div>
            </div>
        </section>

        {/* Sezione Call to Action Finale */}
        <section className="py-5 my-5">
            <div className="p-5 text-white rounded-3 text-center shadow-lg" style={{background: 'linear-gradient(135deg, #007bff 0%, #0056b3 100%)'}}>
                <h2 className="fw-bold display-4">Inizia la Tua Prossima Avventura</h2>
                <p className="lead fs-4 mb-4">Smetti di preoccuparti del meteo. Inizia a pianificare in modo intelligente.</p>
                {!user ? (
                    <Link to="/login" className="btn btn-light btn-lg mt-3 px-5 fw-bold text-primary">
                        Crea un Account Gratuito
                    </Link>
                ) : (
                    <Link to="/trips" className="btn btn-light btn-lg mt-3 px-5 fw-bold text-primary">
                        Vai alla Dashboard
                    </Link>
                )}
            </div>
        </section>
      </div>

      {/* Footer */}
      <Footer />
    </>
  );
}