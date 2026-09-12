# Scheda di acquisizione — nuovo ristorante

Compila questa scheda insieme al ristoratore. Quando è completa, consegnala a un
assistente di programmazione con la richiesta:

> «Personalizza il progetto per il ristorante descritto in questa scheda.
> Modifica solo `config/restaurant.config.ts` e `config/menu.config.ts`,
> poi esegui `npm run db:reset`.»

> 💡 **Le voci contrassegnate con ⭐ sono indispensabili.** Tutto il resto si può
> aggiungere dopo, senza rifare nulla.

---

## 1. Identità del locale

| Campo | Valore |
|---|---|
| ⭐ Nome del ristorante | |
| ⭐ Indirizzo internet desiderato (es. `pizzeria-da-mario`) | |
| Descrizione in due righe | |
| Tipo di locale (pizzeria, trattoria, ristorante…) | |

## 2. Contatti ⭐

| Campo | Valore |
|---|---|
| ⭐ Telefono (quello che squilla in negozio) | |
| Email per gli ordini | |
| ⭐ Indirizzo (via e numero) | |
| ⭐ Città | |
| CAP | |
| Partita IVA | |
| Instagram | |
| Facebook | |
| Sito attuale | |

## 3. Aspetto

| Campo | Valore |
|---|---|
| Logo (file PNG o SVG, meglio quadrato) | ☐ ricevuto |
| ⭐ Colore principale (codice HEX o «come il logo») | |
| Colore secondario | |
| Foto dei piatti | ☐ ricevute ☐ usiamo le illustrazioni |

> Se non c'è un logo digitale, chiedi l'insegna fotografata: basta per partire.
> Se non ci sono foto dei piatti, il progetto include illustrazioni pronte.

## 4. Giorni e orari di apertura ⭐

Segna gli orari **in cui si può ritirare**, non quelli di apertura al pubblico
se sono diversi.

| Giorno | Chiuso | Pranzo (dalle–alle) | Cena (dalle–alle) |
|---|---|---|---|
| Lunedì | ☐ | | |
| Martedì | ☐ | | |
| Mercoledì | ☐ | | |
| Giovedì | ☐ | | |
| Venerdì | ☐ | | |
| Sabato | ☐ | | |
| Domenica | ☐ | | |

**Chiusure già previste** (ferie, festività):

| Data | Motivo |
|---|---|
| | |

## 5. Regole di ritiro ⭐

| Domanda | Risposta |
|---|---|
| ⭐ Ogni quanti minuti proporre un orario? (consigliato: 15) | |
| ⭐ Quanti minuti servono per preparare un ordine? (consigliato: 30) | |
| Quanti ordini al massimo per singolo orario? (0 = illimitato) | |
| Quanti giorni in anticipo si può prenotare? (1 = solo oggi) | |

## 6. Ordine e pagamento

| Domanda | Risposta |
|---|---|
| C'è un ordine minimo? Di quanto? | |
| C'è un costo fisso per ordine (imballaggio…)? | |
| Come si paga? ☐ al ritiro ☐ online (da attivare in seguito) | |

> ⚠️ Nella versione BETA il pagamento online **non è collegato**. Non prometterlo
> come già funzionante.

## 7. Categorie del menu ⭐

Nell'ordine in cui devono comparire sul sito.

| # | Nome categoria | Icona (emoji) | Descrizione breve |
|---|---|---|---|
| 1 | | | |
| 2 | | | |
| 3 | | | |
| 4 | | | |
| 5 | | | |
| 6 | | | |
| 7 | | | |
| 8 | | | |

## 8. Prodotti ⭐

Chiedi il menu in PDF o una foto: si trascrive più in fretta.
Duplica la tabella per ogni categoria.

**Categoria: ______________________**

| Nome | Descrizione (ingredienti) | Prezzo € | Etichetta | Allergeni |
|---|---|---|---|---|
| | | | | |
| | | | | |
| | | | | |
| | | | | |
| | | | | |

> *Etichetta* è il bollino colorato sulla scheda: «Novità», «Piccante»,
> «Vegetariana», «Il più venduto»…

## 9. Varianti e formati

Ci sono prodotti disponibili in più formati?

| Prodotto o categoria | Formati | Sovrapprezzo |
|---|---|---|
| *es. tutte le pizze* | *Normale / Familiare* | *+6,00 €* |
| | | |
| | | |

## 10. Ingredienti da togliere

Quali ingredienti il cliente può chiedere di eliminare?
Di norma sono quelli scritti nella descrizione del piatto.

☐ Usiamo automaticamente gli ingredienti della descrizione di ogni piatto
☐ Solo per questi prodotti: ______________________________________

## 11. Extra a pagamento

L'elenco delle aggiunte, valido per una categoria o per singoli prodotti.

| Extra | Prezzo € | Vale per |
|---|---|---|
| | | |
| | | |
| | | |
| | | |
| | | |
| | | |

## 12. Altre opzioni

Ci sono scelte particolari da chiedere al cliente?
*(es. cottura della pizza, panna sì/no, livello di piccante, posate)*

| Prodotto | Domanda | Risposte possibili | Obbligatoria? | Prezzo |
|---|---|---|---|---|
| | | | ☐ | |
| | | | ☐ | |

## 13. Quantità

| Domanda | Risposta |
|---|---|
| Ci sono prodotti con un massimo per ordine? Quali e quanti? | |
| Ci sono prodotti che si vendono solo a coppie o multipli? | |

## 14. Testi mostrati ai clienti

Se il ristoratore non ha preferenze, si usano quelli predefiniti.

| Dove | Testo |
|---|---|
| Titolo della homepage | *predefinito: «Ordina online e ritira quando vuoi»* |
| Sottotitolo | |
| Pulsante principale | *predefinito: «Ordina da asporto»* |
| Avviso in cima al menu (facoltativo) | |
| Messaggio di conferma | *predefinito: «Il tuo ordine sarà pronto per le {ora}.»* |
| Nota al momento del pagamento | |

## 15. Chi gestisce gli ordini

| Domanda | Risposta |
|---|---|
| Su quale dispositivo arriveranno gli ordini? (tablet, PC cassa, telefono) | |
| C'è già una stampante per gli scontrini? Marca e modello | |
| È collegata via USB, rete o Bluetooth? | |
| Larghezza della carta: ☐ 80 mm ☐ 58 mm | |
| Chi accetta gli ordini durante il servizio? | |
| Serve un avviso sonoro all'arrivo di un ordine? ☐ sì ☐ no | |
| Email dell’account ristoratore | |
| Password iniziale dell’account ristoratore | |

## 16. Note e richieste particolari

```


```

---

## Da fare dopo la compilazione

☐ Aggiornare `config/restaurant.config.ts` (dati, colori, orari, regole, messaggi)
☐ Aggiornare `config/menu.config.ts` (categorie, prodotti, opzioni)
☐ Copiare logo e foto in `public/images/`
☐ Impostare `NEXT_PUBLIC_RESTAURANT_SLUG` nel file `.env`
☐ Eseguire `npm run db:reset`
☐ Controllare il sito su smartphone
☐ Fare un ordine di prova completo, dal menu alla comanda stampata
☐ Verificare che la comanda esca bene dalla stampante del locale
☐ Impostare le credenziali ristoratore demo nel file `.env`
☐ Mostrare al ristoratore come mettere «esaurito» un prodotto
☐ Mostrare come cambiare un prezzo
☐ Mostrare come chiudere per ferie

---

## Le tre cose da spiegare al ristoratore il primo giorno

1. **Come si confermano gli ordini** — `/admin/ordini`, pulsante «Conferma
   ricevuto»; la stampa della comanda resta un’azione manuale separata.
2. **Come si mette esaurito un piatto** — `/admin/menu`, togliere la spunta
   «Disponibile». Sparisce dal sito all'istante.
3. **Come si chiude per un giorno** — `/admin/orari`, togliere la spunta
   «Aperto» sul giorno interessato.

Tutto il resto può aspettare la seconda visita.
