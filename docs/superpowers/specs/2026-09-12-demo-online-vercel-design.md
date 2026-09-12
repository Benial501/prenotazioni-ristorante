# Demo online completa su Vercel — design

## Obiettivo

Pubblicare Casa Napoli come demo funzionante: navigazione cliente, account, ordini, conferma ristoratore e fotografie dei prodotti persistono fra richieste e distribuzioni. Non trasferire dati personali o ordini dal database SQLite locale.

## Servizi

- Vercel ospita l'app Next.js.
- Neon ospita un database PostgreSQL dedicato alla demo.
- Vercel Blob pubblico ospita soltanto le immagini dei prodotti caricate dal ristoratore. Le immagini sono visibili a chi visita il menu; il token di scrittura resta solo sul server.
- L'account Vercel e la risorsa Neon appartengono all'utente. Si usano le quote gratuite iniziali finché disponibili, senza abilitare volontariamente un piano a pagamento.

## Separazione dei ristoranti

La demo contiene Casa Napoli. Ogni query applicativa mantiene `restaurantId` e ogni ristoratore accede solo al locale associato. Questa separazione logica non equivale a un database per ristorante. Quando verrà attivato un cliente reale, il provisioning potrà creare un database e una distribuzione dedicati senza condividere la base dati della demo.

## Sviluppo locale e online

Il file SQLite locale e i suoi dati restano intatti. Lo schema SQLite rimane disponibile per la demo sul Mac. Per la distribuzione viene mantenuta una variante PostgreSQL dello stesso modello; una verifica automatica segnala divergenze strutturali. I comandi locali continuano a usare SQLite; la build Vercel genera Prisma con lo schema PostgreSQL.

## Inizializzazione dei dati

Una procedura esplicita applica lo schema al database Neon vuoto e carica Casa Napoli, menu, orari e ordini fittizi iniziali. Non viene eseguita automaticamente a ogni deploy: il seed attuale ricrea il menu e potrebbe cancellare modifiche dei ristoratori. L'account ristoratore online richiede credenziali non presenti nel repository; nessuna password di esempio fissa viene usata per la pubblicazione.

## Fotografie

La stessa API controlla sessione ristoratore, tipo reale e limite di 4 MB (sotto il limite di 4,5 MB delle funzioni Vercel). In locale salva nella cartella esclusa da Git. Su Vercel salva in Blob e registra l'URL nel prodotto. Il menu cliente visualizza sia icone statiche sia URL Blob; la configurazione immagini di Next.js consente solo gli host Blob necessari. Le fotografie di collaudo locali non vengono caricate online.

## Errori e sicurezza

Se database, token Blob o configurazione non sono disponibili, la distribuzione non viene presentata come demo completa. Le variabili segrete restano in Vercel/Neon, non in Git. Prima di condividere l'URL si verificano una visita al menu, accesso ristoratore, ordine di prova e conferma, caricamento foto e persistenza dopo nuovo caricamento.

## Fuori ambito

Pagamenti reali, stampa termica automatica, provisioning automatico di ristoranti e migrazione degli ordini locali.
