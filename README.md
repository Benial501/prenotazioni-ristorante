# Ordini da asporto per ristoranti — BETA

Sistema completo con cui un ristorante riceve **ordini da asporto con ritiro programmato**
direttamente dai propri clienti, e li gestisce da un'area riservata con **comanda stampabile**.

Il progetto contiene un ristorante dimostrativo completamente inventato — **Casa Napoli** —
pronto da mostrare a un ristoratore.

## L’idea

Una piattaforma mobile-first che permette a ogni ristorante di avere un sito
personalizzato per gli ordini da asporto, senza dipendere da marketplace e
commissioni per singolo ordine. Il cliente consulta il menu, personalizza i
prodotti, sceglie l’orario di ritiro e può ordinare come ospite oppure usare un
profilo per ritrovare i propri dati già compilati.

Il ristoratore dispone di un’area riservata per confermare gli ordini, stampare
le comande e gestire autonomamente menu, disponibilità, fotografie dei prodotti,
orari, metodi di pagamento e identità grafica. L’interfaccia operativa è rapida
su smartphone e più dettagliata su computer.

## Tecnologie utilizzate

- **Next.js 15 e React 19** per sito cliente, area ristoratore e API nello stesso progetto.
- **TypeScript** per mantenere coerenti dati, componenti e logica del server.
- **Tailwind CSS 4** per un’interfaccia responsive progettata prima per lo smartphone.
- **Prisma ORM e SQLite** per ristoranti, utenti, sessioni, menu e ordini della demo.
- **Zod** per validare sul server accessi, profili, prodotti e ordini.
- **Scrypt e sessioni HTTP-only** per la protezione degli account.
- **Node.js** per il caricamento locale e la verifica delle fotografie dei prodotti.

L’architettura è predisposta per più ristoranti: dati, prezzi, ordini e accessi
sono sempre associati allo specifico ristorante. In produzione SQLite e il
salvataggio locale delle immagini potranno essere sostituiti con database e
spazio file gestiti senza cambiare l’esperienza dell’applicazione.

```
Cliente → Menu → Prodotto → Personalizzazione → Carrello → Orario di ritiro
        → Dati → Conferma → #1042 → Area ristorante → Stampa comanda
```

---

## Indice

- [A. Struttura del progetto](#a-struttura-del-progetto)
- [B. Installazione](#b-installazione)
- [C. Avvio](#c-avvio)
- [D. Cambiare ristorante](#d-cambiare-ristorante)
- [E. Aggiungere e modificare prodotti](#e-aggiungere-e-modificare-prodotti)
- [F. Colori, logo e branding](#f-colori-logo-e-branding)
- [G. Orari di apertura e di ritiro](#g-orari-di-apertura-e-di-ritiro)
- [H. Stampare le comande](#h-stampare-le-comande)
- [I. Stampa automatica su stampante termica (in produzione)](#i-stampa-automatica-su-stampante-termica-in-produzione)
- [J. Funzionalità già operative](#j-funzionalità-già-operative)
- [K. Da sviluppare nella versione PRO](#k-da-sviluppare-nella-versione-pro)
- [L. Checklist per un nuovo ristorante](#l-checklist-per-un-nuovo-ristorante)
- [Percorso della demo commerciale](#percorso-della-demo-commerciale)
- [Scelte tecniche](#scelte-tecniche)

---

## A. Struttura del progetto

```
.
├── config/                        ⚙️  TUTTO QUELLO CHE SI PERSONALIZZA È QUI
│   ├── restaurant.config.ts       Nome, logo, colori, contatti, orari, regole di ritiro
│   ├── menu.config.ts             Categorie, prodotti, varianti, extra, ingredienti
│   └── types.ts                   Tipi dei due file sopra (non serve modificarlo)
│
├── prisma/
│   ├── schema.prisma              Modello dati (Restaurant, Category, Product, Order…)
│   ├── seed.ts                    Scrive nel database quello che c'è in /config
│   └── dev.db                     Il database SQLite (creato da `npm run setup`)
│
├── public/images/                 Logo e illustrazioni dei prodotti (SVG originali)
│
├── src/
│   ├── app/
│   │   ├── page.tsx               🏷  Landing commerciale del prodotto (per te)
│   │   ├── demo/                  Scorciatoia: /demo → sito del ristorante
│   │   │
│   │   ├── r/[slug]/              🍕 SITO CLIENTE
│   │   │   ├── page.tsx           Home del ristorante
│   │   │   ├── menu/              Menu con categorie e prodotti
│   │   │   ├── carrello/          Carrello
│   │   │   ├── checkout/          Orario di ritiro + dati + pagamento
│   │   │   └── ordine/[numero]/   Conferma dell'ordine
│   │   │
│   │   ├── admin/                 👨‍🍳 AREA RISTORANTE
│   │   │   ├── page.tsx           Riepilogo
│   │   │   ├── ordini/            Ordini in tempo reale
│   │   │   ├── ordini/[id]/stampa Comanda da stampare
│   │   │   ├── menu/              Categorie e prodotti
│   │   │   ├── prodotti/[id]/     Scheda prodotto (varianti, extra, ingredienti)
│   │   │   ├── orari/             Orari di apertura e regole di ritiro
│   │   │   └── impostazioni/      Dati, colori e messaggi del ristorante
│   │   │
│   │   ├── api/                   Rotte del server
│   │   │   ├── orders/            Creazione ordine (ricalcolo prezzi)
│   │   │   ├── pickup-slots/      Orari di ritiro disponibili
│   │   │   └── admin/             Ordini, categorie, prodotti, orari, impostazioni
│   │   │
│   │   └── globals.css            Stili globali + REGOLE DI STAMPA della comanda
│   │
│   ├── components/
│   │   ├── client/                ProductCard, ProductModal, OptionGroup, CartView,
│   │   │                          PickupTimeSelector, CheckoutForm, OrderConfirmation,
│   │   │                          MenuBrowser, CategoryNav, SiteHeader, CartBar
│   │   ├── admin/                 OrderBoard, OrderCard, PrintOrder, MenuEditor,
│   │   │                          ProductEditor, HoursEditor, SettingsEditor, AdminSidebar
│   │   └── ui/                    Button, Badge, Field, Modal, QuantityStepper, OptionList
│   │
│   ├── lib/
│   │   ├── restaurant.ts          Accesso ai dati del ristorante (punto unico)
│   │   ├── orders.ts              Creazione ordini, stati, viste
│   │   ├── pricing.ts             🔒 Ricalcolo dei prezzi lato server
│   │   ├── pickup-slots.ts        🕐 Generazione degli orari di ritiro
│   │   ├── validation.ts          Regole di validazione del cliente
│   │   ├── admin-validation.ts    Regole di validazione dell'area ristorante
│   │   ├── cart-context.tsx       Carrello nel browser
│   │   ├── theme.ts               Colori del ristorante → variabili CSS
│   │   ├── datetime.ts            Date, orari e fuso orario
│   │   ├── money.ts               Importi in centesimi e formattazione
│   │   └── admin-auth.ts          Punto in cui innestare l'autenticazione vera
│   │
│   └── types/index.ts             Tipi condivisi fra server e browser
│
├── middleware.ts                  Protezione opzionale di /admin con password
└── CHECKLIST-NUOVO-RISTORANTE.md  Scheda da compilare con il ristoratore
```

---

## B. Installazione

Serve **Node.js 20 o superiore**. Non serve installare nessun database:
la BETA usa SQLite, cioè un semplice file.

```bash
npm install
cp .env.example .env
npm run setup
```

`npm run setup` fa tre cose: prepara il client del database, crea le tabelle e
inserisce il ristorante dimostrativo con menu e due ordini di esempio.

---

## C. Avvio

```bash
npm run dev
```

### Demo online su Vercel

La distribuzione usa **PostgreSQL su Neon** per ordini, account e menu e
**Vercel Blob** per le fotografie. Il database SQLite del Mac resta separato.

1. Crea un database Neon vuoto e un progetto Vercel collegato a questa repository.
2. Collega al progetto uno store Vercel Blob **pubblico**. Vercel aggiunge
   `BLOB_READ_WRITE_TOKEN` come variabile riservata.
3. Imposta su Vercel `DATABASE_URL` con la stringa PostgreSQL di Neon e
   `NEXT_PUBLIC_RESTAURANT_SLUG=casa-napoli`. La build usa `vercel.json` e
   `npm run build:vercel`.
4. **Una sola volta**, con `DATABASE_URL` verso Neon e una nuova
   `DEMO_RESTAURANT_PASSWORD` di almeno 12 caratteri, applica lo schema e
   inizializza i dati:

   ```bash
   npx prisma db push --schema prisma/schema.postgres.prisma
   npm run db:seed:online
   ```

Il seed online rifiuta database SQLite, la password dimostrativa e un locale
già presente. Non eseguire `db:reset` su Neon: cancella dati e ordini. Il token
Blob e la stringa del database non devono essere inseriti in Git.

Le foto caricate sul Mac restano solo nella sua cartella locale; le foto
caricate online sono pubbliche nel menu e persistono in Blob. Il limite è
4 MB per foto, perché le funzioni Vercel accettano richieste fino a 4,5 MB.

| Indirizzo | Cosa trovi |
|---|---|
| http://localhost:3000 | Landing commerciale del prodotto (quella che mostri tu) |
| http://localhost:3000/r/casa-napoli | Sito del ristorante — la parte che usa il cliente |
| http://localhost:3000/demo | Scorciatoia allo stesso sito |
| http://localhost:3000/admin | Area ristorante |

Per la versione di produzione:

```bash
npm run build
npm start
```

### Comandi disponibili

| Comando | Cosa fa |
|---|---|
| `npm run dev` | Avvia in sviluppo |
| `npm run build` / `npm start` | Compila e avvia in produzione |
| `npm run setup` | Prima installazione: database + dati dimostrativi |
| `npm run db:seed` | Riapplica `config/` al database esistente (mantiene gli ordini) |
| `npm run db:reset` | **Cancella tutto** e ricrea dai file di configurazione |
| `npm run db:studio` | Apre un'interfaccia grafica sul database |

> `db:reset` cancella anche gli ordini di prova: è il comando giusto prima di
> una presentazione, per ripartire puliti.

---

## D. Cambiare ristorante

Ci sono **due strade**, complementari.

### 1. Dal file di configurazione (per creare una nuova demo)

Apri **`config/restaurant.config.ts`**. È commentato riga per riga: cerca i
commenti che iniziano con `MODIFICA QUI`.

```ts
export const restaurantConfig: RestaurantConfig = {
  slug: "casa-napoli",          // finisce nell'indirizzo: /r/casa-napoli
  name: "Casa Napoli",
  description: "...",
  logoUrl: "/images/logo.svg",
  phone: "+39 02 1234567",
  email: "ordini@casanapoli.example",
  address: "Via Roma 10",
  city: "Milano",
  primaryColor: "#C8452F",      // colore principale
  secondaryColor: "#1F4B3F",    // colore secondario
  minimumOrder: 10,             // in EURO, 0 = nessun minimo
  // ...orari, regole di ritiro, messaggi, metodi di pagamento
};
```

Poi allinea lo slug nel file `.env`:

```bash
NEXT_PUBLIC_RESTAURANT_SLUG="nome-del-ristorante"
```

e rigenera il database:

```bash
npm run db:reset
```

**Non serve toccare nessun altro file.** Colori, nome, contatti, orari e
messaggi si propagano ovunque da soli.

### 2. Dall'area ristorante (per le modifiche di tutti i giorni)

`/admin/impostazioni` permette al ristoratore di cambiare da solo nome,
contatti, colori, ordine minimo, metodi di pagamento e i testi mostrati ai
clienti, senza toccare il codice.

> **Come convivono le due strade:** i file in `config/` sono il *punto di
> partenza*; una volta creato il database, la verità è nel database e l'admin
> lo modifica. `npm run db:seed` riporta il database allo stato dei file di
> configurazione.

---

## E. Aggiungere e modificare prodotti

### Dall'area ristorante (consigliato per il ristoratore)

`/admin/menu` → **Modifica** su un prodotto, oppure **+ Aggiungi un prodotto**.

Da lì si gestiscono nome, descrizione, prezzo, immagine, categoria,
disponibilità, quantità minima e massima e **tutte le opzioni**:

| Tipo di opzione | A cosa serve | Esempio |
|---|---|---|
| **Formato / variante** | Una sola scelta, obbligatoria | Normale / Familiare +6,00 € |
| **Scelta** | Una o più scelte, decidi tu quante | Cottura: normale / ben cotta |
| **Ingredienti da togliere** | Il cliente elimina quello che non vuole | Senza basilico |
| **Extra a pagamento** | Aggiunte con sovrapprezzo | + Burrata 3,00 € |

Per ogni gruppo puoi indicare se è **obbligatorio** e quante opzioni si possono
selezionare al minimo e al massimo (0 = nessun limite).

### Dal file di configurazione (per preparare una demo in blocco)

Apri **`config/menu.config.ts`**. La struttura è questa:

```ts
{
  name: "Pizze",
  emoji: "🍕",
  defaultImage: "/images/products/pizza.svg",
  products: [
    {
      name: "Margherita",
      description: "Pomodoro San Marzano, fiordilatte, basilico",
      price: 8,                       // in EURO
      allergens: "Glutine, latte",
      optionGroups: [
        formatoPizza,                 // blocco riutilizzabile definito in alto
        daTogliere("Pomodoro", "Fiordilatte", "Basilico"),
        extraPizza,
      ],
    },
  ],
}
```

In cima al file ci sono **blocchi riutilizzabili** (`formatoPizza`,
`extraPizza`, `daTogliere(...)`, `salse`): cambi il prezzo della burrata in un
punto solo e cambia su tutte le pizze.

Dopo le modifiche: `npm run db:reset`.

### Immagini dei prodotti

Le illustrazioni incluse sono SVG originali creati per questo progetto
(`public/images/products/`), quindi liberi da diritti.

Per usare foto vere: mettile in `public/images/products/` e indica il percorso
nel campo `image` del prodotto (o dal menu a tendina nella scheda prodotto).
Formato consigliato: quadrato, almeno 600×600 px, JPG o WebP.

---

## F. Colori, logo e branding

**Bastano due colori.** Vengono applicati automaticamente a pulsanti, badge,
accenti, link e stati attivi di tutto il sito cliente.

- da file: `primaryColor` e `secondaryColor` in `config/restaurant.config.ts`
- dall'admin: `/admin/impostazioni` → *Logo e colori*

Il colore del testo sopra i pulsanti colorati viene scelto in automatico
(bianco o nero) in base al contrasto, così il sito resta leggibile anche con un
colore chiaro. La logica è in `src/lib/theme.ts`.

**Logo:** metti il file in `public/images/` e scrivi il percorso in `logoUrl`
(es. `/images/logo.svg`). Se lo lasci vuoto viene usata l'emoji indicata in
`logoEmoji`.

**Caratteri:** il progetto usa i caratteri già presenti nel dispositivo
(nessun font da scaricare), così il sito è veloce e funziona anche senza rete.
Per cambiarli, modifica `--font-display` e `--font-sans` in
`src/app/globals.css`.

---

## G. Orari di apertura e di ritiro

Dall'admin: **`/admin/orari`**. Da file: la sezione `openingHours` e `pickup`
di `config/restaurant.config.ts`.

```ts
openingHours: [
  { weekday: 1, ranges: [] },                              // lunedì chiuso
  { weekday: 2, ranges: [{ from: "18:00", to: "22:30", label: "Cena" }] },
  { weekday: 5, ranges: [                                   // doppia fascia
      { from: "12:00", to: "14:30", label: "Pranzo" },
      { from: "18:00", to: "23:00", label: "Cena" },
  ]},
],

pickup: {
  slotIntervalMinutes: 15,     // orari ogni 15 min: 18:00, 18:15, 18:30…
  preparationTimeMinutes: 30,  // il primo orario utile è fra 30 minuti
  maxOrdersPerSlot: 4,         // max 4 ordini per orario (0 = illimitato)
  maxDaysAhead: 3,             // oggi, domani e dopodomani
},
```

`weekday`: **0 = domenica**, 1 = lunedì … 6 = sabato. `ranges: []` significa
giorno di chiusura.

Da queste regole il sistema calcola da solo gli orari mostrati al cliente,
escludendo quelli già passati e quelli pieni. Il controllo viene rifatto sul
server al momento della conferma: un orario non più valido viene rifiutato con
un messaggio chiaro.

**Chiusure straordinarie** (ferie, festività): campo `closures` in
`config/restaurant.config.ts`.

```ts
closures: [{ date: "2026-12-25", reason: "Natale" }],
```

---

## H. Stampare le comande

1. `/admin/ordini` → **Stampa comanda** sull'ordine.
2. Si apre una scheda con l'anteprima in scala reale e parte da sola la
   finestra di stampa del browser.
3. Scegli la stampante della cucina e conferma.

**Impostazioni consigliate nel browser:** margini *Nessuno*, intestazioni e
piè di pagina disattivati. Fatto una volta, il browser le ricorda.

La comanda è larga **72 mm**, cioè l'area stampabile di una stampante termica
da 80 mm — lo standard in cucina e in cassa.

### Come modificare la comanda

| Cosa vuoi cambiare | Dove intervenire |
|---|---|
| Contenuto e ordine delle voci | `src/components/admin/PrintOrder.tsx` |
| Larghezza della carta, margini | `src/app/globals.css`, blocco `@media print` |
| Stampanti da 58 mm | `--comanda-width: 48mm` in `globals.css` |

Tutto ciò che ha la classe `no-print` sparisce in stampa: sulla carta finisce
solo la comanda.

---

## I. Stampa automatica su stampante termica (in produzione)

> **Sii onesto con il ristoratore su questo punto.**
>
> Un browser **non può** inviare da solo un ordine a una stampante termica
> senza che qualcuno prema «Stampa». È una limitazione di sicurezza dei
> browser, non un limite di questo progetto. In questa BETA la stampa è quindi
> **a un clic**, non automatica.

Per arrivare alla stampa davvero automatica (l'ordine arriva → lo scontrino
esce da solo) servono un componente in più. Tre strade, dalla più semplice:

### 1. PrintNode — la via più rapida

Servizio a pagamento (pochi euro al mese per stampante). Si installa un piccolo
programma sul computer del locale e si stampa via API.

```ts
// src/lib/printing.ts (da creare)
export async function stampaAutomatica(order: OrderView) {
  await fetch("https://api.printnode.com/printjobs", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(process.env.PRINTNODE_API_KEY + ":"),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      printerId: Number(process.env.PRINTNODE_PRINTER_ID),
      title: `Ordine #${order.orderNumber}`,
      contentType: "raw_base64",
      content: comandaEscPos(order),   // vedi punto 3
    }),
  });
}
```
Poi basta richiamarla in `createOrder()` (`src/lib/orders.ts`), subito dopo il
salvataggio dell'ordine.

**Pro:** funziona subito, gestisce code ed errori. **Contro:** costo mensile e
dipendenza da un servizio esterno.

### 2. QZ Tray — gratuito, gira sul computer del locale

Programma da installare sul PC della cassa; il sito gli parla dal browser.
Richiede un certificato per la firma dei comandi.

```ts
await qz.websocket.connect();
const config = qz.configs.create("EPSON TM-T20III");
await qz.print(config, [{ type: "raw", format: "base64", data: comandaEscPos(order) }]);
```

**Pro:** nessun costo ricorrente. **Contro:** va installato e configurato su
ogni postazione.

### 3. Piccolo agente locale (la strada più solida a regime)

Un programma leggero (Node.js o Python) sul computer del locale che:
1. chiede al server `GET /api/admin/orders?status=NUOVO` ogni pochi secondi
   — oppure resta in ascolto su una connessione aperta;
2. converte l'ordine in comandi **ESC/POS**;
3. lo manda alla stampante via USB, rete o Bluetooth.

```js
// agente-stampa/index.js  (esempio con node-thermal-printer)
const printer = new ThermalPrinter({
  type: PrinterTypes.EPSON,
  interface: "tcp://192.168.1.50",   // indirizzo della stampante in rete
});

printer.alignCenter();
printer.setTextSize(1, 1);
printer.println(ordine.ristorante);
printer.println(`ORDINE #${ordine.orderNumber}`);
printer.drawLine();
printer.alignLeft();
printer.println(`RITIRO: ${ordine.pickupTime}`);
// ...
printer.cut();
await printer.execute();
```

**Pro:** nessun servizio esterno, controllo totale, funziona anche se la rete
esce e rientra. **Contro:** va scritto e mantenuto (è mezza giornata di lavoro).

### Cosa è già pronto per tutte e tre

- `GET /api/admin/orders?status=NUOVO` restituisce gli ordini nuovi in JSON;
- `PATCH /api/admin/orders/[id]` con `{ "printed": true }` segna l'ordine come
  stampato (il campo `printedAt` esiste già nel database), così l'agente non
  ristampa due volte lo stesso ordine;
- `src/components/admin/PrintOrder.tsx` contiene già il **formato esatto** della
  comanda, da riprodurre in ESC/POS.

---

## J. Funzionalità già operative

**Sito cliente**
- Home con stato di apertura e prossimo orario di ritiro disponibile
- Menu con categorie generate dai dati e navigazione che segue lo scorrimento
- Scheda prodotto con varianti, ingredienti da togliere, extra a pagamento,
  note per la cucina e quantità — **con prezzo che si aggiorna in tempo reale**
- Gruppi di opzioni obbligatori e facoltativi, con minimo e massimo di scelte
- Carrello persistente (sopravvive al ricaricamento della pagina), con
  modifica, cambio quantità ed eliminazione delle righe
- Ordine minimo con avviso e blocco del proseguimento
- Scelta di giorno e orario di ritiro calcolati dalle regole del ristorante
- Checkout con dati cliente, note e metodo di pagamento
- Accesso cliente facoltativo: chi ha un account trova nome, telefono ed email
  già compilati; chi preferisce può continuare come ospite
- Pagina di conferma con numero ordine leggibile (#1042), riepilogo e indirizzo
- Interfaccia interamente in italiano, pensata prima per lo smartphone

**Area ristorante**
- Riepilogo della giornata: ordini, incasso previsto, prossimi ritiri
- Schermata ordini che **si aggiorna da sola ogni 10 secondi**, con avviso
  sonoro opzionale sui nuovi arrivi
- Ogni ordine mostra orario di ritiro, cliente, telefono, prodotti,
  personalizzazioni, note e totale
- Conferma rapida degli ordini nuovi, con vista compatta da telefono e vista
  completa da computer
- **Comanda stampabile** da 72 mm, con anteprima in scala reale
- Gestione categorie: creazione, rinomina, riordino, visibilità, eliminazione
- Gestione prodotti: creazione, modifica, riordino, disponibilità, eliminazione
- Editor completo delle opzioni di prodotto (i quattro tipi)
- Gestione orari di apertura, anche con doppia fascia giornaliera
- Regole di ritiro: intervallo, tempo di preparazione, limite per orario,
  giorni prenotabili
- Impostazioni ristorante: dati, colori, logo, ordine minimo, costi, metodi di
  pagamento, testi mostrati ai clienti

**Sicurezza e correttezza**
- 🔒 **I prezzi non arrivano mai dal browser**: il server rilegge tutto dal
  database e ricalcola i totali (`src/lib/pricing.ts`)
- Validazione di ogni ordine: prodotti esistenti e disponibili, opzioni valide
  e appartenenti al prodotto, gruppi obbligatori, minimo e massimo di scelte,
  quantità, ordine minimo, metodo di pagamento attivo
- Riverifica dell'orario di ritiro al momento della conferma
- Importi gestiti in centesimi interi: nessun errore di arrotondamento
- Messaggi d'errore chiari e in italiano
- Password cifrate, sessioni protette e separazione fra account cliente e
  account ristoratore associato al proprio locale

**Accessibilità**
- Etichette collegate a ogni campo, errori annunciati agli screen reader
- Focus sempre visibile, navigazione da tastiera nella finestra prodotto
- Contrasto del testo calcolato in automatico sui colori del ristorante
- Rispetto della preferenza di sistema «riduci animazioni»

---

## K. Da sviluppare nella versione PRO

| Area | Cosa manca | Note |
|---|---|---|
| **Multi-ristorante** | Pannello per gestire più locali | L'architettura è già pronta: ogni dato è agganciato a un `restaurantId` e l'indirizzo contiene lo slug. Manca l'interfaccia e il collegamento utente ↔ ristorante. |
| **Pagamenti online** | Stripe / Nexi / Satispay | La struttura c'è (`paymentMethods`, `paymentStatus`): manca il collegamento vero. **Nella BETA non c'è nessun pagamento reale.** |
| **Stampa automatica** | Vedi il punto I | |
| **Notifiche** | Email o SMS di conferma al cliente, notifica al ristorante | Servono un servizio email (Resend, Postmark) e uno SMS. |
| **Tempo reale** | Connessione permanente al posto del controllo ogni 10 s | Cambia solo `loadOrders` in `OrderBoard.tsx`. |
| **Consegna a domicilio** | Indirizzo, zone, costi di consegna | Il campo `deliveryEnabled` esiste già. |
| **Statistiche** | Piatti più venduti, andamento incassi | I dati sono già nel database. |
| **Link conferma protetto** | Codice casuale nell'indirizzo dell'ordine | Oggi `/ordine/1042` è raggiungibile conoscendo il numero. |
| **Coupon e fidelizzazione** | Sconti, punti, promozioni | Volutamente fuori dalla BETA. |
| **Provisioning nuovi ristoranti** | Database dedicato e distribuzione dedicata per ciascun cliente reale | La demo online usa un solo database Neon. |

---

## L. Checklist per un nuovo ristorante

La scheda da compilare insieme al ristoratore è nel file
**[CHECKLIST-NUOVO-RISTORANTE.md](./CHECKLIST-NUOVO-RISTORANTE.md)**.

Una volta compilata, per ottenere la versione personalizzata basta consegnarla a
un assistente di programmazione con questa richiesta:

> «Personalizza questo progetto per il ristorante descritto nella scheda
> allegata. Modifica solo `config/restaurant.config.ts` e `config/menu.config.ts`,
> poi esegui `npm run db:reset`.»

Il progetto è organizzato apposta perché quella sia l'unica cosa da fare.

---

## Percorso della demo commerciale

Da fare davanti al ristoratore, in cinque minuti:

1. **Apri** `http://localhost:3000` → «Questo è il prodotto».
2. **Prova il sito dimostrativo** → si apre Casa Napoli.
3. **Ordina da asporto** → scegli *Margherita*.
4. **Personalizza**: Familiare, aggiungi Burrata, togli il basilico.
   → *fai notare che il prezzo cambia da solo: 8,00 → 17,00 €*.
5. **Aggiungi al carrello**, aggiungi delle patatine, vai al carrello.
6. **Continua** → scegli **19:30**.
7. Inserisci **Mario Rossi**, telefono, e la nota «Tagliare la pizza a spicchi».
8. **Conferma ordine** → compare **Ordine #1042**.
9. Apri `http://localhost:3000/admin/ordini` → *«ecco cosa vede lei in cucina»*.
10. Mostra **Ritiro 19:30**, il nome, il telefono, gli extra e l'ingrediente tolto.
11. Premi **Stampa comanda** → esce la comanda già pronta per la stampante.

Prima di ogni presentazione, per ripartire da zero:

```bash
npm run db:reset
```

Il primo ordine che farai sarà sempre il **#1042** (si imposta con
`startingOrderNumber` in `config/restaurant.config.ts`).

---

## Scelte tecniche

| Scelta | Perché |
|---|---|
| **Next.js 15 + React 19 + TypeScript** | Un unico progetto per sito, area riservata e API. Facile da pubblicare (Vercel, o un qualsiasi server Node). |
| **Tailwind CSS v4** | Nessun file di configurazione; i colori del ristorante entrano come variabili CSS e cambiano tutto il sito. |
| **Prisma + SQLite / PostgreSQL** | SQLite è comodo sul Mac; Neon rende persistente la demo online. Gli schemi restano allineati con `npm run prisma:check`. |
| **Importi in centesimi** | I numeri decimali sbagliano gli arrotondamenti: su uno scontrino non è accettabile. |
| **Carattere di sistema** | Nessun font da scaricare: sito più veloce e nessuna dipendenza dalla rete. |
| **Controllo ordini ogni 10 s** | Affidabile e senza infrastruttura. Il passaggio al tempo reale tocca una sola funzione. |
| **Nessuna libreria per stato/moduli** | Meno dipendenze da mantenere; il carrello sta in 150 righe leggibili. |

### Note di onestà sulla BETA

- **Non ci sono pagamenti online reali.** «Paga al ritiro» è l'unico flusso
  operativo; il pagamento online è predisposto ma disattivato.
- **La stampa non è automatica**: richiede un clic. Il motivo e le soluzioni
  sono al punto I.
- **Gli account demo usano credenziali dimostrative**: prima della produzione
  vanno sostituite e il database va spostato su un servizio adatto al traffico.
- **La pagina di conferma è raggiungibile conoscendo il numero d'ordine.** Per
  la produzione va aggiunto un codice casuale nell'indirizzo.
- **SQLite non è adatto a più server contemporaneamente**: per la produzione con
  traffico reale si passa a PostgreSQL.

---

*Casa Napoli, i suoi prodotti, i prezzi, gli indirizzi, i recapiti e i clienti
degli ordini di esempio sono completamente inventati e servono solo alla
dimostrazione del prodotto.*
