### README.md

-----

# Wayther: Il Tuo Pianificatore di Viaggi Intelligente

Wayther è una **Single Page Application (SPA)** moderna sviluppata con **React 19** che rivoluziona il modo di organizzare i viaggi.

Con Wayther puoi:

  * Pianificare itinerari complessi con più tappe.
  * Impostare data e ora di arrivo per ogni tappa.
  * Visualizzare le **previsioni meteo orarie** esatte per ogni momento del viaggio.

Il tutto grazie a **Firebase** per autenticazione e database, senza bisogno di un backend tradizionale. L'interfaccia è realizzata con **Bootstrap 5** per un'esperienza fluida e intuitiva.

-----

## 🔎 Perché Scegliere Wayther

  * **Pianificazione + Meteo**: Tutto in un'unica piattaforma, tappa per tappa, ora per ora.
  * **Personalizzazione Totale**: Itinerari, note, durata delle soste adattati alle tue esigenze.
  * **Esperienza Utente Curata**: Navigazione fluida e form intelligenti per organizzare anche i viaggi più complessi.

-----

## 📊 Caratteristiche Principali

  * **Gestione Itinerari (CRUD)**: Crea, visualizza, modifica ed elimina viaggi.
  * **Tappe Dettagliate**: Luogo, orario di arrivo, durata permanenza, note personali.
  * **Meteo Orario Integrato**: API Open-Meteo per previsioni affidabili.
  * **Ricerca Luoghi Intelligente**: Autocompletamento con Nominatim (OpenStreetMap).
  * **Pagine Dettaglio**: Meteo 24h per ogni località.
  * **Autenticazione & Ruoli**: Login sicuro con Firebase Authentication.
  * **Navigazione Protetta**: Accesso riservato a utenti autenticati.
  * **Pannello Admin**: Gestione contenuti in evidenza.
  * **Profilo Personalizzabile**: Unita di misura, formato orario, lingua.
  * **Gestione Stato**: Redux Toolkit per stabilità e manutenibilità.
  * **Form con Validazione**: React Hook Form + Zod per feedback in tempo reale.

-----

## 🛠️ Stack Tecnologico

| Componente | Tecnologia Utilizzata |
| :--- | :--- |
| **Framework** | React 19 (Vite) |
| **Routing** | React Router v6 |
| **Gestione Stato** | Redux Toolkit & Redux Thunk |
| **Form & Validazione** | React Hook Form & Zod |
| **UI Framework** | Bootstrap 5.3 & Bootstrap Icons |
| **Backend (BaaS)** | Firebase Authentication & Cloud Firestore |
| **API Esterne** | Open-Meteo (meteo), Nominatim/OSM (geocoding) |

-----

## 📂 Struttura del Progetto

```
/src
├── api/          # Client API esterne (Nominatim, Open-Meteo)
├── app/          # Store Redux (store.js)
├── components/   # UI riutilizzabili
├── features/     # Redux slice e logica di stato
├── firebase/     # Configurazione Firebase
├── hooks/        # Hook personalizzati
├── pages/        # Componenti di pagina
├── routes/       # Routing logico
└── utils/        # Funzioni utilità
```

-----

## 🚀 Installazione e Configurazione

### Prerequisiti

  * **Node.js** (versione 18 o superiore, LTS consigliata) e **npm** installati sul sistema.

    ```bash
    # Verifica versioni
    node -v
    npm -v

    # Se non installato, scarica Node.js LTS da:
    https://nodejs.org/
    ```

  * Un account Google per utilizzare Firebase.

  * Un editor di codice (consigliato Visual Studio Code).

### 1\. Creazione Progetto con Vite

Apri un terminale ed esegui questo comando per creare la struttura base del progetto React.

```bash
npm create vite@latest wayther -- --template react
```

Spostati nella cartella del progetto appena creata:

```bash
cd wayther
```

### 2\. Installazione Dipendenze

Installa tutte le librerie necessarie per l'applicazione con un unico comando.

```bash
npm install react-router-dom @reduxjs/toolkit react-redux firebase bootstrap bootstrap-icons react-hook-form @hookform/resolvers zod
```

### 3\. Configurazione di Bootstrap

Apri il file `src/main.jsx` e aggiungi questa riga all'inizio per importare lo stile di Bootstrap in tutta l'app.

```javascript
import 'bootstrap/dist/css/bootstrap.min.css';
```

### 4\. Configurazione Firebase e Credenziali

1.  **Crea un Progetto**: Vai sulla [console di Firebase](https://console.firebase.google.com/) e crea un nuovo progetto.

2.  **Registra l'App Web**: All'interno del progetto, vai su "Impostazioni progetto" e nella sezione "Le tue app", clicca sull'icona `</>` per registrare una nuova applicazione web.

3.  **Ottieni le Credenziali**: Firebase ti fornirà un oggetto di configurazione (`firebaseConfig`). Copialo.

4.  **Crea il file `.env.local`**: Nella cartella principale del tuo progetto (`wayther`), crea un file chiamato `.env.local`.

5.  **Inserisci le Chiavi**: Incolla le tue credenziali nel file, aggiungendo il prefisso `VITE_` a ogni chiave.

    ```env
    VITE_FIREBASE_API_KEY="AIzaSy..."
    VITE_FIREBASE_AUTH_DOMAIN="tuo-progetto.firebaseapp.com"
    VITE_FIREBASE_PROJECT_ID="tuo-progetto"
    VITE_FIREBASE_STORAGE_BUCKET="tuo-progetto.appspot.com"
    VITE_FIREBASE_MESSAGING_SENDER_ID="1234567890"
    VITE_FIREBASE_APP_ID="1:1234567890:web:..."
    ```

### 5\. Abilitazione Servizi Firebase

Dal menu a sinistra nella console di Firebase:

**1. Abilita Authentication**

  * Vai alla sezione **Authentication** e clicca su "Inizia".
  * Nella scheda "Metodo di accesso", seleziona **Email/password** e abilitalo.

**2. Abilita Cloud Firestore**

  * Vai alla sezione **Cloud Firestore** e clicca su "Crea database".
  * Scegli di avviarlo in **modalità di produzione**.
  * Scegli la località del server (es. `europe-west`).

### 6\. Configurazione Regole di Sicurezza

In **Cloud Firestore**, vai alla scheda **Regole**. Sostituisci il contenuto esistente con queste regole:

```javascript
rules_version = '2';

// Definiamo le regole per il servizio Cloud Firestore.
service cloud.firestore {
  // Le regole si applicano a tutti i documenti nel database specificato.
  match /databases/{database}/documents {
    
    // --- Regole per la Collezione 'users' ---
    // Questa sezione protegge i dati personali degli utenti.
    match /users/{userId} {
      /**
       * REGOLA DI LETTURA (read):
       * Un utente può leggere un profilo se:
       * 1. È autenticato (request.auth != null).
       * 2. È il proprietario del profilo (request.auth.uid == userId).
       * OPPURE
       * 3. Ha il ruolo di 'admin'. Questo viene verificato accedendo al documento
       * del richiedente nella collezione 'users' e controllando il campo 'role'.
       * Questo permette a un amministratore di visualizzare i profili di altri utenti.
       */
      allow read: if request.auth != null && (request.auth.uid == userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      
      /**
       * REGOLA DI SCRITTURA (write):
       * Un utente può modificare un profilo (es. aggiornare le preferenze) solo se:
       * 1. È autenticato.
       * 2. È il proprietario di quel profilo (request.auth.uid == userId).
       * Questo impedisce a qualsiasi utente, inclusi gli admin, di modificare i dati di altri utenti.
       */
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    // --- Regole per la Collezione 'trips' (Itinerari) ---
    match /trips/{tripId} {
      /**
       * REGOLA DI LETTURA (read):
       * Un itinerario può essere letto se:
       * 1. È pubblico (resource.data.isPublic == true) -> (Regola non implementata ma prevista).
       * OPPURE
       * 2. L'utente è il proprietario dell'itinerario (request.auth.uid == resource.data.userId).
       * 'resource.data' fa riferimento ai dati del documento 'trip' che si sta cercando di leggere.
       * OPPURE
       * 3. L'utente è un amministratore.
       */
      allow read: if resource.data.isPublic == true || (request.auth != null && (request.auth.uid == resource.data.userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin'));
      
      /**
       * REGOLA DI CREAZIONE (create):
       * Permette a QUALSIASI utente autenticato di creare un nuovo itinerario.
       * La condizione `request.resource.data.userId == request.auth.uid` è cruciale:
       * - `request.resource.data` si riferisce ai dati che il client sta CERCANDO di scrivere.
       * - Questa regola impone che l'ID utente nel nuovo documento che si sta creando
       * DEVE corrispondere all'ID dell'utente che sta effettuando la richiesta.
       * Questo previene che un utente possa creare un itinerario per conto di un altro.
       */
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;

      /**
       * REGOLE DI AGGIORNAMENTO E CANCELLAZIONE (update, delete):
       * Un itinerario esistente può essere modificato o eliminato solo se:
       * 1. L'utente è il proprietario (request.auth.uid == resource.data.userId).
       * OPPURE
       * 2. L'utente è un amministratore.
       */
      allow update, delete: if request.auth != null && (request.auth.uid == resource.data.userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      
      // --- Sottocollezione 'stops' (Tappe) ---
      // Queste regole sono annidate dentro 'trips' perché le tappe esistono solo
      // all'interno di un itinerario.
      match /stops/{stopId} {
        /**
         * REGOLE DI LETTURA E SCRITTURA (read, write):
         * Un utente può leggere o scrivere (creare, modificare, eliminare) una tappa se:
         * 1. È il proprietario dell'itinerario genitore. Questo viene verificato risalendo
         * al documento `/trips/$(tripId)` e controllandone il campo `userId`.
         * OPPURE
         * 2. È un amministratore.
         */
        allow read, write: if request.auth != null && (request.auth.uid == get(/databases/$(database)/documents/trips/$(tripId)).data.userId || get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin');
      }
    }

    // --- Regole per la Collezione 'featured_places' (Destinazioni Suggerite) ---
    match /featured_places/{placeId} {
      /**
       * REGOLA DI LETTURA (read):
       * `allow read: if true;` significa che CHIUNQUE, anche utenti non autenticati,
       * può leggere la lista delle destinazioni suggerite. È una collezione pubblica.
       */
      allow read: if true;
      
      /**
       * REGOLA DI SCRITTURA (write):
       * Solo gli utenti con il ruolo di 'admin' possono scrivere in questa collezione
       * (aggiungere, modificare o rimuovere una destinazione suggerita).
       */
      allow write: if request.auth != null && get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

### 7\. Creazione Utenti Demo e Ruoli

**1. Crea gli Utenti in Authentication**

  * Vai su **Authentication → Users**.
  * Clicca "Aggiungi utente" e crea: `admin@demo.com` e `user@demo.com`.
  * Copia l'**UID** di ciascun utente.

**2. Assegna i Ruoli in Firestore**

  * Vai su **Cloud Firestore → Dati**.
  * Crea una collezione chiamata `users`.
  * Aggiungi due documenti, usando gli UID come ID:
      * **Documento Admin**: ID: `UID_dell_admin`, campo `email`: "admin@demo.com", campo `role`: "admin".
      * **Documento User**: ID: `UID_del_user`, campo `email`: "user@demo.com", campo `role`: "user".

### 8\. Avvio dell'Applicazione

Ora che Firebase è configurato, torna al terminale ed esegui il server di sviluppo.

```bash
npm run dev
```

Apri il browser all'indirizzo `http://localhost:5173`. Il tuo ambiente è pronto\!

-----

🛰️ **Buon viaggio con Wayther\!**