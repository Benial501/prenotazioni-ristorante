# Account clienti e ristoratori — Specifica di progetto

## Obiettivo

Introdurre autenticazione interna con due ruoli, senza rendere obbligatorio
l’account per ordinare. Il cliente registrato trova i propri dati già compilati
al checkout; l’ospite inserisce gli stessi dati durante l’ordine. Il ristoratore
accede esclusivamente agli ordini del proprio locale e dispone di una vista
rapida da telefono e di una vista più completa da computer.

## Principi

- L’ordine come ospite resta il percorso principale e non viene ostacolato da
  finestre o richieste di registrazione.
- Un account cliente serve soltanto a conservare nome, cognome, telefono ed
  email e a precompilare il checkout.
- Nessun utente può registrarsi pubblicamente come ristoratore.
- Ogni accesso amministrativo e ogni query amministrativa viene risolto tramite
  il `restaurantId` associato alla sessione del ristoratore.
- I dati del cliente presenti nell’ordine restano una fotografia immutabile del
  momento dell’acquisto, anche quando il profilo viene modificato in seguito.
- Nessun pagamento reale viene introdotto.

## Modello dati

Il database aggiunge un modello `User` con email normalizzata e univoca,
password cifrata, ruolo `CUSTOMER` oppure `RESTAURANT`, dati anagrafici e
relazione facoltativa a un ristorante. Il ruolo `RESTAURANT` richiede sempre un
`restaurantId`; il ruolo `CUSTOMER` non può averlo.

Un modello `Session` conserva un token casuale memorizzato solo come hash,
l’utente, la scadenza e le date di creazione/ultimo utilizzo. Il browser riceve
il token originale in un cookie `httpOnly`, `sameSite=lax` e `secure` in
produzione. Logout e scadenza eliminano la sessione.

`Customer` riceve un collegamento facoltativo all’account cliente. Un ordine
continua a dipendere dal record `Customer` e dai suoi valori storici; gli ordini
ospite hanno il collegamento account vuoto. La creazione ordine non accetta mai
un’identità utente inviata dal browser: ricava l’eventuale utente dalla sessione.

## Password e sessioni

Le password vengono elaborate con `scrypt` e sale casuale usando il modulo
crittografico di Node, senza nuove dipendenze. Non vengono mai registrate nei
log né restituite dalle API. Sono richiesti almeno 8 caratteri. I confronti
usano funzioni a tempo costante.

La sessione dura 30 giorni. Le funzioni centrali sono responsabili di creare,
leggere e revocare una sessione; pagine e API non leggono direttamente il
cookie. Le API di modifica usano soltanto richieste same-origin e verificano la
sessione sul server.

## Percorso cliente

L’intestazione e la barra inferiore mostrano “Accedi” quando non esiste una
sessione cliente e “Profilo” quando il cliente è collegato. La pagina di accesso
offre tre azioni chiare:

1. accedere con email e password;
2. creare un account cliente con email, password, nome, cognome e telefono;
3. continuare come ospite e tornare al menu.

Menu, personalizzazione e carrello funzionano sempre senza account. Al checkout:

- il cliente autenticato riceve nome, cognome, telefono ed email precompilati
  dal profilo, ma può correggerli per il singolo ordine;
- l’ospite compila obbligatoriamente nome, cognome e telefono; l’email resta
  facoltativa secondo le regole attuali;
- l’ordine viene sempre ricalcolato e validato dal server come oggi.

La pagina Profilo consente di aggiornare soltanto i dati usati al checkout e di
uscire. Non introduce indirizzi, preferenze, punti fedeltà o pagamenti salvati.

## Percorso ristoratore

Il ristoratore usa la stessa pagina di accesso, ma il suo account viene creato
esclusivamente dal seed/configurazione o da un futuro flusso amministrativo non
pubblico. Dopo l’accesso viene indirizzato a `/admin/ordini`.

`requireAdminRestaurant()` non usa più lo slug predefinito: richiede una
sessione con ruolo `RESTAURANT` e recupera il ristorante collegato. Tutte le
pagine e le API sotto `/admin` restano protette dalla stessa funzione. Un
cliente autenticato riceve accesso negato e viene indirizzato all’accesso.

### Telefono

La prima schermata mostra una lista compatta ordinata per ritiro. Ogni riga
contiene ora grande, numero ordine, nome cliente, telefono, quantità/piatti e
stato. Per un ordine nuovo l’azione primaria è “Conferma ricevuto”. Il dettaglio
si apre toccando la riga e contiene note, personalizzazioni, totale e stampa.
Filtri e controlli secondari restano fuori dalla prima schermata mobile.

### Computer

La vista mantiene schede complete a più colonne, filtri, aggiornamento,
informazioni cliente, dettaglio prodotti, note, totale e stampa. L’orario resta
l’elemento visivamente prioritario. L’unica transizione operativa richiesta è
da `NUOVO` a `IN_PREPARAZIONE`, mostrata come “Confermato”.

La stampa resta manuale tramite un clic e non viene descritta come automatica.

## Pagine e API

- `/accedi`: accesso, registrazione cliente e continuazione come ospite.
- `/profilo`: dati cliente autenticato e logout.
- `/api/auth/register`: crea esclusivamente account `CUSTOMER`.
- `/api/auth/login`: verifica credenziali e crea la sessione.
- `/api/auth/logout`: revoca la sessione corrente.
- `/api/profile`: legge e aggiorna il profilo cliente corrente.
- `/admin/*` e `/api/admin/*`: richiedono ruolo ristoratore e ristorante
  associato.

Le risposte di autenticazione usano messaggi italiani generici che non rivelano
se un indirizzo email esiste. Gli errori di validazione indicano i campi da
correggere senza termini tecnici.

## Seed e configurazione demo

Il seed crea un account ristoratore dimostrativo collegato a Casa Napoli. Le
credenziali demo arrivano da variabili d’ambiente dedicate e documentate in
`.env.example`; nessuna password reale viene salvata nei file del progetto. Se
le variabili non sono presenti, il seed locale usa credenziali esplicitamente
dimostrative mostrate nella documentazione.

Il reset del database ricrea account e sessioni demo insieme agli altri dati.

## Stati ed errori

- Credenziali errate: messaggio unico “Email o password non corretti”.
- Email già registrata: invito ad accedere, senza creare duplicati.
- Sessione scaduta: ritorno alla pagina di accesso con destinazione originale.
- Account ristoratore senza ristorante: accesso negato e messaggio controllato.
- Errore temporaneo: i dati inseriti nei moduli restano visibili e l’utente può
  riprovare.
- Checkout autenticato con profilo incompleto: mostra i campi mancanti come per
  un ospite e permette di completare l’ordine.

## Verifica

I test automatici coprono cifratura e verifica password, creazione/scadenza
sessioni, registrazione esclusivamente cliente, isolamento per `restaurantId`,
precompilazione del checkout e rifiuto delle API admin per ospiti e clienti.

La verifica manuale copre:

1. ospite: menu → carrello → dati checkout → conferma;
2. cliente: registrazione → profilo → menu → checkout precompilato;
3. ristoratore da telefono: accesso → lista compatta → conferma ordine;
4. ristoratore da computer: accesso → filtri/dettagli → stampa comanda;
5. logout e tentativi di accesso a pagine di ruolo diverso.

Prima della consegna devono riuscire i test, `npm run build` e un reset del
database in un ambiente di verifica separato, per non eliminare gli ordini
locali dell’utente.
