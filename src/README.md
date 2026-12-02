# Image Manager

## Descrizione del progetto

Image Manager nasce dall'esigenza di realizzare un gestionale per la catalogazione, l'organizzazione e la distribuzione di immagini, pensato per semplificare il lavoro di chi deve gestire grandi quantità di contenuti visivi e condividerli con diversi clienti.

L'obiettivo del progetto non è soltanto archiviare e visualizzare immagini, ma creare un flusso di lavoro completo che permetta di analizzarle, organizzarle, verificarle e inviarle direttamente ai clienti tramite email.

Ho scelto questa direzione perché un semplice sistema di gestione delle immagini, senza un'effettiva possibilità di utilizzarle o distribuirle, avrebbe avuto un'utilità limitata.

## Tecnologie utilizzate

### Frontend
- Angular
- TypeScript
- PrimeNG
- HTML e CSS

### Backend
- Node.js
- NestJS
- TypeScript
- REST API

### Database
- SQLite
- TypeORM

### Servizi esterni
- Firebase Authentication per l'accesso tramite Google
- Gemini AI per l'analisi automatica delle immagini
- Nodemailer per l'invio delle email

### Deploy e hosting
- Railway per il deploy e l'hosting del backend
- Configurazione degli environment Angular per separare sviluppo locale e produzione

## Funzionalità principali

### Autenticazione e gestione utenti

Il sistema supporta due modalità di autenticazione:

- Accesso tramite account Google, utilizzando Firebase Authentication.
- Accesso tramite email e password, attraverso un sistema di autenticazione personalizzato basato su Node.js e NestJS.

Il backend gestisce l'autenticazione e l'autorizzazione degli utenti tramite token JWT.

Ogni utente dispone dei propri clienti e dei relativi dati, mantenendo separate le informazioni associate ai diversi account.

### Analisi automatica delle immagini tramite AI

Una delle funzionalità principali del progetto è l'integrazione con Gemini AI.

Quando vengono caricate delle immagini, il sistema può analizzarle automaticamente e generare:

- Una descrizione dell'immagine.
- Una categoria.
- Tag descrittivi.
- Informazioni sugli attributi visivi, come colori, materiali, fantasie e stile.
- Un'indicazione per distinguere le immagini relative alla moda da quelle non pertinenti.

L'analisi viene eseguita tramite il backend, che comunica con il servizio Gemini utilizzando le API.

### Gestione e revisione delle immagini

Le immagini vengono organizzate in un'interfaccia dedicata che permette di visualizzarne le informazioni e gestirne lo stato.

Tra le funzionalità disponibili:

- Visualizzazione delle immagini caricate.
- Apertura dei dettagli tramite doppio click.
- Consultazione delle descrizioni e dei tag generati dall'intelligenza artificiale.
- Modifica della descrizione e aggiunta di tag personalizzati.
- Approvazione, rifiuto o revisione delle immagini.
- Selezione delle immagini da distribuire ai clienti.
- Filtri per organizzare e individuare rapidamente i contenuti.

Il sistema gestisce inoltre gli errori durante la lettura dei file, evitando che un'immagine danneggiata interrompa l'intero processo di caricamento.

### Gestione dei clienti

La sezione Clients permette di gestire i clienti associati all'utente autenticato.

È possibile:

- Visualizzare l'elenco dei clienti.
- Creare nuovi clienti.
- Consultare le informazioni dei clienti.
- Eliminare i clienti non più necessari.

I dati vengono salvati nel database SQLite tramite il backend NestJS.

### Invio delle immagini tramite email

Il progetto integra un sistema di invio email che permette di distribuire le immagini selezionate direttamente ai clienti.

Il flusso di lavoro è il seguente:

1. L'utente carica e organizza le immagini.
2. Le immagini vengono analizzate automaticamente da Gemini.
3. L'utente controlla le informazioni e decide quali immagini approvare.
4. Seleziona le immagini da inviare.
5. Accede alla sezione Clients e sceglie il cliente destinatario.
6. Il sistema prepara l'email con oggetto, messaggio e immagini allegate.
7. Il backend invia l'email tramite Nodemailer e il servizio SMTP configurato.

È consigliato controllare anche la cartella Spam o Posta indesiderata nel caso in cui l'email non venga visualizzata nella posta in arrivo.

## Architettura

Il progetto utilizza un'architettura frontend/backend separata.

Angular gestisce l'interfaccia utente e comunica con il backend attraverso API REST.

NestJS gestisce la logica applicativa, l'autenticazione, le operazioni sul database, l'analisi delle immagini tramite Gemini e l'invio delle email.

SQLite viene utilizzato come database per memorizzare le informazioni applicative.

Le configurazioni di sviluppo e produzione sono separate tramite environment Angular, permettendo di utilizzare il backend locale durante lo sviluppo e il backend pubblicato durante l'utilizzo online.

## Deploy

Il backend è stato pubblicato utilizzando Railway, una piattaforma cloud che permette di distribuire applicazioni backend e gestire le variabili d'ambiente necessarie al funzionamento del progetto.

Il database SQLite viene mantenuto su un volume persistente, in modo da conservare i dati anche dopo i riavvii e i nuovi deploy del servizio.

La configurazione del frontend distingue l'ambiente di sviluppo da quello di produzione, consentendo di lavorare e testare localmente senza modificare manualmente gli URL del backend a ogni pubblicazione.

## Tempi di sviluppo

Il progetto è stato realizzato in **4 giorni lavorativi**, utilizzando strumenti e tool di supporto allo sviluppo per ottimizzare il workflow, velocizzare le attività di implementazione e ridurre i tempi di sviluppo.

L'utilizzo di questi strumenti ha permesso di concentrarsi maggiormente sull'architettura dell'applicazione, sull'integrazione tra le tecnologie e sulla realizzazione delle funzionalità principali.

## Obiettivo finale

Image Manager vuole offrire uno strumento pratico per gestire l'intero ciclo di vita delle immagini: dal caricamento iniziale, all'analisi automatica, alla revisione e infine alla distribuzione ai clienti.

L'integrazione tra gestione dei contenuti, intelligenza artificiale e invio email rende il progetto un'applicazione completa, con un utilizzo concreto e un flusso di lavoro orientato a esigenze reali.
