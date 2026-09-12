# Istruzioni per un assistente di programmazione

Progetto: **sito di ordini da asporto per ristoranti italiani** (BETA commerciale).
Interfaccia interamente in italiano, pensata prima per lo smartphone.

Leggi il `README.md` per il quadro completo. Qui sotto solo ciò che serve per
non sbagliare le modifiche.

## Personalizzare per un nuovo ristorante

Nel 95% dei casi bastano **due file**:

- `config/restaurant.config.ts` — nome, logo, colori, contatti, orari,
  regole di ritiro, ordine minimo, metodi di pagamento, messaggi
- `config/menu.config.ts` — categorie, prodotti, varianti, ingredienti da
  togliere, extra

Poi: aggiorna `NEXT_PUBLIC_RESTAURANT_SLUG` in `.env` ed esegui `npm run db:reset`.

**Non modificare i componenti** per cambiare testi, prezzi, colori o orari:
tutto passa dalla configurazione o dall'area admin.

## Regole da rispettare

1. **Gli importi sono interi in centesimi** nel database e nella logica
   (`8,00 € → 800`). Nei file di configurazione e nei moduli dell'admin si
   scrivono in euro, e la conversione avviene in un solo punto
   (`src/lib/money.ts`, `src/lib/admin-validation.ts`).
2. **Non fidarti mai dei prezzi che arrivano dal browser.** Il server rilegge
   sempre prodotti e opzioni dal database e ricalcola i totali in
   `src/lib/pricing.ts`. Se aggiungi campi che influenzano il prezzo, il
   calcolo va fatto lì.
3. **Ogni query passa da un `restaurantId`.** Il progetto è predisposto per
   diventare multi-ristorante: non scrivere query che presuppongono un solo
   locale. Il punto d'ingresso è `src/lib/restaurant.ts`.
4. **Gli orari di ritiro si generano in un posto solo**
   (`src/lib/pickup-slots.ts`), usato sia per mostrarli al cliente sia per
   validarli alla conferma. Non duplicare quella logica.
5. **Date e orari viaggiano come stringhe** `"AAAA-MM-GG"` e `"HH:MM"`, nel
   fuso del ristorante (`src/lib/datetime.ts`). Non usare `new Date()` per
   confronti di calendario.
6. **Tutti i testi visibili sono in italiano**, con il «lei» evitato e un tono
   diretto. Niente termini tecnici nell'area admin: si dice *Prodotto*, non
   *entity*; *Opzioni*, non *option group*; *Impostazioni ristorante*, non
   *tenant configuration*.
7. **I colori arrivano da variabili CSS** impostate a runtime
   (`src/lib/theme.ts`). Usa le classi `bg-brand`, `text-brand`, `bg-accent`…
   e non scrivere codici colore fissi nei componenti del sito cliente.

## Struttura in breve

| Cartella | Contenuto |
|---|---|
| `src/app/r/[slug]/` | Sito cliente (home, menu, carrello, checkout, conferma) |
| `src/app/admin/` | Area ristorante (ordini, menu, prodotti, orari, impostazioni, stampa) |
| `src/app/api/` | Rotte del server |
| `src/components/client/` · `admin/` · `ui/` | Componenti riutilizzabili |
| `src/lib/` | Logica: prezzi, orari, ordini, validazione, tema |
| `prisma/schema.prisma` · `seed.ts` | Modello dati e dati dimostrativi |

## Cosa NON fare in questa BETA

- Non collegare pagamenti reali senza che sia stato chiesto esplicitamente.
- Non dichiarare che la stampa su stampante termica è automatica: non lo è
  (vedi il punto I del README). Serve un clic.
- Non aggiungere dipendenze senza necessità: il progetto ne ha poche apposta.
- Non inserire dati di ristoranti reali, loghi o foto protette da copyright.

## Verifiche prima di considerare finito un lavoro

```bash
npm run build      # deve compilare senza errori di tipo
npm run db:reset   # il seed deve funzionare
```

Poi prova a mano il percorso completo: menu → personalizzazione → carrello →
orario → conferma → `/admin/ordini` → stampa comanda.
