/**
 * @file src/pages/TripsListPage.jsx
 * @description Pagina dedicata alla gestione degli itinerari di viaggio dell'utente.
 * Permette di visualizzare la lista dei viaggi, crearne di nuovi, rinominarli
 * ed eliminarli tramite un'interfaccia modale.
 */

import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { fetchTrips, createTrip, deleteTrip, renameTrip } from '../features/trips/tripsSlice';

/**
 * @constant tripSchema
 * @description Schema di validazione Zod per i dati del form di creazione/modifica di un itinerario.
 * Definisce le regole per i campi 'name' e 'notes'.
 */
const tripSchema = z.object({
  name: z.string().min(3, { message: "Il nome deve essere di almeno 3 caratteri." }).max(100),
  notes: z.string().max(500, { message: "Le note non possono superare i 500 caratteri." }).optional(),
});

/**
 * Componente modale riutilizzabile per la creazione e la modifica di un itinerario.
 * @param {object} props - Le proprietà del componente.
 * @param {boolean} props.isOpen - Controlla la visibilità del modale.
 * @param {function} props.onClose - Funzione da chiamare per chiudere il modale.
 * @param {function} props.onSubmit - Funzione di callback per la sottomissione del form.
 * @param {object|null} props.editingTrip - L'oggetto dell'itinerario in modifica, o null se si sta creando.
 * @param {function} props.register - Funzione `register` di React Hook Form.
 * @param {object} props.errors - Oggetto contenente gli errori di validazione del form.
 * @param {boolean} props.isSubmitting - Stato che indica se il form è in fase di invio.
 */
function TripModal({ isOpen, onClose, onSubmit, editingTrip, register, errors, isSubmitting }) {
  if (!isOpen) return null;

  return (
    <>
      <div className="modal-backdrop fade show"></div>
      <div className="modal fade show" style={{ display: 'block' }} tabIndex="-1">
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{editingTrip ? 'Modifica Itinerario' : 'Nuovo Itinerario'}</h5>
              <button type="button" className="btn-close" onClick={onClose} aria-label="Close"></button>
            </div>
            <form onSubmit={onSubmit} noValidate>
              <div className="modal-body">
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Nome Itinerario</label>
                  <input type="text" id="name" className={`form-control ${errors.name ? 'is-invalid' : ''}`} {...register('name')} />
                  {errors.name && <div className="invalid-feedback">{errors.name.message}</div>}
                </div>
                <div className="mb-3">
                  <label htmlFor="notes" className="form-label">Note (opzionale)</label>
                  <textarea id="notes" className={`form-control ${errors.notes ? 'is-invalid' : ''}`} rows="3" {...register('notes')}></textarea>
                  {errors.notes && <div className="invalid-feedback">{errors.notes.message}</div>}
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onClose}>Annulla</button>
                <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                  {isSubmitting ? (editingTrip ? 'Salvataggio...' : 'Creazione...') : 'Salva'}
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
 * Componente principale che renderizza la lista degli itinerari dell'utente.
 */
export default function TripsListPage() {
  const dispatch = useDispatch();
  const { user } = useSelector(state => state.auth);
  const { items: trips, status, error } = useSelector(state => state.trips);
  
  // Stato per gestire la visibilità del modale e l'itinerario in modifica.
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);

  // Hook per la gestione del form (validazione, sottomissione, reset).
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(tripSchema),
  });
  
  // Effetto per caricare gli itinerari dell'utente quando il componente viene montato
  // o quando l'ID utente cambia.
  useEffect(() => {
    if (user?.uid) {
      dispatch(fetchTrips(user.uid));
    }
  }, [user, dispatch]);

  // Funzione per chiudere il modale e resettare lo stato del form.
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingTrip(null);
    reset({ name: '', notes: '' });
  };

  // Funzione per aprire il modale in modalità "creazione".
  const openCreateModal = () => {
    setEditingTrip(null);
    reset({ name: '', notes: '' });
    setIsModalOpen(true);
  };

  // Funzione per aprire il modale in modalità "modifica", pre-compilando i dati.
  const openRenameModal = (trip) => {
    setEditingTrip(trip);
    reset({ name: trip.name, notes: trip.notes || '' });
    setIsModalOpen(true);
  };

  // Gestisce la sottomissione del form, dispatchando l'azione corretta (rinomina o crea).
  const handleFormSubmit = async (data) => {
    if (editingTrip) {
      await dispatch(renameTrip({ tripId: editingTrip.id, newName: data.name, newNotes: data.notes }));
    } else {
      await dispatch(createTrip({ tripData: data, userId: user.uid }));
    }
    closeModal();
  };

  // Gestisce la richiesta di eliminazione di un itinerario, con conferma utente.
  const handleDeleteTrip = (tripId) => {
    if (window.confirm("Sei sicuro di voler eliminare questo itinerario e tutte le sue tappe? L'azione è irreversibile.")) {
      dispatch(deleteTrip(tripId));
    }
  };

  return (
    <>
      <div>
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="mb-0">I Miei Itinerari</h1>
          <button className="btn btn-primary" onClick={openCreateModal}>
            <i className="bi bi-plus-circle me-2"></i>
            Crea nuovo itinerario
          </button>
        </div>

        {/* Gestione degli stati di caricamento e errore */}
        {status === 'loading' && <div className="text-center"><div className="spinner-border"></div></div>}
        {status === 'failed' && <div className="alert alert-danger">Errore: {error}</div>}
        
        {/* Messaggio mostrato quando non ci sono itinerari */}
        {status === 'succeeded' && trips.length === 0 && (
          <div className="text-center p-5 bg-light rounded">
            <i className="bi bi-signpost-split fs-1 text-muted"></i>
            <h4 className="mt-3">Nessun itinerario trovato</h4>
            <p className="text-muted">Inizia a pianificare il tuo prossimo viaggio creando il tuo primo itinerario.</p>
          </div>
        )}

        {/* Lista degli itinerari */}
        {status === 'succeeded' && trips.length > 0 && (
          <div className="list-group">
            {trips.map(trip => (
              <div className="list-group-item list-group-item-action" key={trip.id}>
                <div className="d-flex align-items-center">
                  <Link to={`/trip/${trip.id}`} className="flex-grow-1 text-decoration-none text-dark">
                    <h5 className="mb-1">{trip.name}</h5>
                    <p className="mb-1 text-muted small">{trip.notes || 'Nessuna nota.'}</p>
                    {trip.createdAt?.seconds && <small className="text-muted">Creato il: {new Date(trip.createdAt.seconds * 1000).toLocaleDateString('it-IT')}</small>}
                  </Link>
                  <div className="ms-auto d-flex gap-2">
                      <button className="btn btn-outline-primary btn-sm" onClick={() => openRenameModal(trip)} title="Rinomina">
                          <i className="bi bi-pencil-fill"></i>
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => handleDeleteTrip(trip.id)} title="Elimina">
                          <i className="bi bi-trash-fill"></i>
                      </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Renderizzazione del componente modale */}
      <TripModal 
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSubmit(handleFormSubmit)}
        editingTrip={editingTrip}
        register={register}
        errors={errors}
        isSubmitting={isSubmitting}
      />
    </>
  );
}