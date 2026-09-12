# Account clienti e ristoratori Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aggiungere account cliente facoltativi e account ristoratore protetti, con checkout precompilato e gestione ordini ottimizzata separatamente per telefono e computer.

**Architecture:** L’autenticazione resta interna a Next.js e SQLite: password con `scrypt`, sessioni opache con cookie `httpOnly` e ruoli verificati sul server. Il cliente può sempre ordinare come ospite; il profilo autenticato fornisce soltanto i valori iniziali del checkout. L’area ristoratore risolve sempre il `restaurantId` dalla sessione e presenta gli stessi ordini in una vista mobile compatta e una desktop completa.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Prisma 6, SQLite, Zod, `node:crypto`, Tailwind CSS 4.

**Spec:** `docs/superpowers/specs/2026-09-11-account-clienti-e-ristoratori-design.md`

## Global Constraints

- Gli importi restano interi in centesimi e ogni totale viene ricalcolato in `src/lib/pricing.ts`.
- Ogni query ristoratore usa il `restaurantId` ricavato dalla sessione; mai uno slug inviato dal browser.
- Le date restano stringhe `AAAA-MM-GG` e gli orari `HH:MM` nel fuso del ristorante.
- Tutti i testi visibili sono in italiano e usano termini comprensibili al ristoratore.
- Nessun pagamento reale e nessuna dichiarazione di stampa automatica.
- Nessuna registrazione pubblica può creare il ruolo `RESTAURANT`.
- Il workspace non è attualmente un repository Git: i checkpoint di commit saranno eseguiti solo se Git viene inizializzato prima dell’esecuzione.

---

### Task 1: Modello utenti, sessioni e collegamento clienti

**Files:**
- Modify: `prisma/schema.prisma`
- Modify: `prisma/seed.ts`
- Modify: `.env.example`
- Create: `src/lib/password.ts`
- Create: `src/lib/password.test.ts`

**Interfaces:**
- Produces: `hashPassword(password: string): Promise<string>` e `verifyPassword(password: string, stored: string): Promise<boolean>`.
- Produces: modelli Prisma `User`, `Session` e relazione facoltativa `Customer.userId`.
- Consumes: `node:crypto` con `scrypt`, `randomBytes` e `timingSafeEqual`.

- [ ] **Step 1: Scrivere i test password fallenti**

```ts
test("la password corretta verifica l'hash e quella errata no", async () => {
  const stored = await hashPassword("password-demo-123");
  assert.equal(await verifyPassword("password-demo-123", stored), true);
  assert.equal(await verifyPassword("password-sbagliata", stored), false);
  assert.notEqual(stored, "password-demo-123");
});

test("un hash malformato viene rifiutato", async () => {
  assert.equal(await verifyPassword("password-demo-123", "non-valido"), false);
});
```

- [ ] **Step 2: Verificare il fallimento atteso**

Run: `npx tsx --test src/lib/password.test.ts`
Expected: FAIL perché `src/lib/password.ts` non esiste.

- [ ] **Step 3: Implementare password con formato versionato**

```ts
const KEY_LENGTH = 64;
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}
export async function verifyPassword(password: string, stored: string) {
  const [version, saltText, keyText] = stored.split("$");
  if (version !== "scrypt" || !saltText || !keyText) return false;
  const expected = Buffer.from(keyText, "base64url");
  const actual = await derive(password, Buffer.from(saltText, "base64url"), expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
```

- [ ] **Step 4: Aggiungere lo schema Prisma**

```prisma
model User {
  id           String    @id @default(cuid())
  email        String    @unique
  passwordHash String
  role         String    @default("CUSTOMER")
  firstName    String    @default("")
  lastName     String    @default("")
  phone        String    @default("")
  restaurantId String?
  restaurant   Restaurant? @relation(fields: [restaurantId], references: [id], onDelete: Cascade)
  sessions     Session[]
  customers    Customer[]
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
  @@index([restaurantId])
}
model Session {
  id        String   @id @default(cuid())
  tokenHash String   @unique
  userId    String
  expiresAt DateTime
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  user User @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@index([userId])
  @@index([expiresAt])
}
```

Add `users User[]` to `Restaurant`; add `userId String?`, `user User?`, and `@@index([userId])` to `Customer`.

- [ ] **Step 5: Aggiornare seed e ambiente demo**

Use `DEMO_RESTAURANT_EMAIL` default `ristoratore@casanapoli.demo` and `DEMO_RESTAURANT_PASSWORD` default `demo-ristorante`; normalize the email, hash the password and upsert one `RESTAURANT` user with `restaurantId: restaurant.id`. Document both variables in `.env.example` as demo-only credentials.

- [ ] **Step 6: Verificare Task 1**

Run: `npx tsx --test src/lib/password.test.ts`
Expected: 2 tests PASS.

Run: `npx prisma validate`
Expected: schema valido.

---

### Task 2: Servizio di sessione e controllo ruoli

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/lib/auth.test.ts`
- Modify: `src/lib/admin-auth.ts`
- Delete: `middleware.ts`

**Interfaces:**
- Produces: `SESSION_COOKIE`, `createSession(userId: string)`, `getCurrentUser()`, `deleteCurrentSession()`, `requireCustomerUser()`, `requireRestaurantUser()`.
- Produces: `requireAdminRestaurant()` che restituisce soltanto il ristorante della sessione `RESTAURANT`.
- Consumes: `cookies()` da `next/headers`, Prisma e SHA-256 per memorizzare l’hash del token.

- [ ] **Step 1: Scrivere test fallenti per token e autorizzazione pura**

Estrarre e testare funzioni pure `hashSessionToken(token)` e `canAccessRole(actual, required)`:

```ts
test("l'hash del token è stabile e non espone il token", () => {
  const hash = hashSessionToken("token-segreto");
  assert.equal(hash, hashSessionToken("token-segreto"));
  assert.equal(hash.includes("token-segreto"), false);
});
test("un cliente non può accedere come ristoratore", () => {
  assert.equal(canAccessRole("CUSTOMER", "RESTAURANT"), false);
  assert.equal(canAccessRole("RESTAURANT", "RESTAURANT"), true);
});
```

- [ ] **Step 2: Verificare il fallimento atteso**

Run: `npx tsx --test src/lib/auth.test.ts`
Expected: FAIL perché le funzioni non esistono.

- [ ] **Step 3: Implementare sessioni opache**

`createSession` genera 32 byte casuali, salva solo SHA-256 in `Session`, imposta scadenza a 30 giorni e scrive `restaurant_session` con `httpOnly: true`, `sameSite: "lax"`, `secure: process.env.NODE_ENV === "production"`, `path: "/"`, `maxAge: 2_592_000`.

`getCurrentUser` legge il cookie, cerca una sessione non scaduta e include `user.restaurant`; ritorna `null` per cookie mancante/scaduto. `deleteCurrentSession` elimina dal database la sessione corrispondente e cancella il cookie.

- [ ] **Step 4: Sostituire l’accesso admin dimostrativo**

```ts
export async function requireAdminRestaurant() {
  const user = await requireRestaurantUser();
  if (!user.restaurantId || !user.restaurant) {
    throw new AdminAccessError("Account ristoratore non associato a un locale.");
  }
  return user.restaurant;
}
```

Rimuovere `middleware.ts`: la protezione reale vive nelle pagine e API tramite `requireAdminRestaurant`, evitando il precedente Basic Auth parallelo.

- [ ] **Step 5: Verificare Task 2**

Run: `npx tsx --test src/lib/auth.test.ts src/lib/password.test.ts`
Expected: tutti i test PASS.

---

### Task 3: API registrazione, accesso, uscita e profilo

**Files:**
- Create: `src/lib/auth-validation.ts`
- Create: `src/lib/auth-validation.test.ts`
- Create: `src/app/api/auth/register/route.ts`
- Create: `src/app/api/auth/login/route.ts`
- Create: `src/app/api/auth/logout/route.ts`
- Create: `src/app/api/profile/route.ts`

**Interfaces:**
- Produces: `registerSchema`, `loginSchema`, `profileSchema` con tipi Zod inferiti.
- Consumes: `hashPassword`, `verifyPassword`, `createSession`, `deleteCurrentSession`, `requireCustomerUser`.
- API returns: `{ user: { email, firstName, lastName, phone, role } }` oppure `{ errors: string[] }`.

- [ ] **Step 1: Scrivere test fallenti per la validazione**

```ts
test("la registrazione non accetta un ruolo dal browser", () => {
  const parsed = registerSchema.parse({
    email: "Mario@Example.it", password: "password1",
    firstName: "Mario", lastName: "Rossi", phone: "333 1234567",
    role: "RESTAURANT",
  });
  assert.equal("role" in parsed, false);
  assert.equal(parsed.email, "mario@example.it");
});
test("la password richiede almeno otto caratteri", () => {
  assert.equal(registerSchema.safeParse({ email: "a@b.it", password: "corta", firstName: "Aaa", lastName: "Bbb", phone: "3331234567" }).success, false);
});
```

- [ ] **Step 2: Verificare il fallimento atteso**

Run: `npx tsx --test src/lib/auth-validation.test.ts`
Expected: FAIL perché `auth-validation.ts` non esiste.

- [ ] **Step 3: Implementare schemi e API**

`registerSchema` usa `.strip()`, normalizza email con `trim().toLowerCase()`, richiede password 8–128 caratteri e riusa le regole di nome/cognome/telefono. La route registra sempre `role: "CUSTOMER"` in una transazione, gestisce email duplicata con “Questa email è già registrata. Accedi al tuo account.” e crea la sessione.

La route login restituisce sempre “Email o password non corretti.” per utente assente o password errata; dopo il login risponde con `redirectTo: "/admin/ordini"` per `RESTAURANT` e con il parametro `next` same-origin per `CUSTOMER`.

La route profilo permette a un cliente di leggere e aggiornare solo `firstName`, `lastName`, `phone`, `email`; gestisce collisioni email e non accetta `role`, `restaurantId` o password.

- [ ] **Step 4: Verificare Task 3**

Run: `npx tsx --test src/lib/auth-validation.test.ts src/lib/auth.test.ts src/lib/password.test.ts`
Expected: tutti i test PASS.

---

### Task 4: Interfaccia di accesso, registrazione e profilo cliente

**Files:**
- Create: `src/app/accedi/page.tsx`
- Create: `src/components/auth/AuthPanel.tsx`
- Create: `src/app/profilo/page.tsx`
- Create: `src/components/auth/ProfileForm.tsx`
- Modify: `src/components/client/SiteHeader.tsx`
- Modify: `src/components/client/AppBottomNav.tsx`
- Modify: `src/app/r/[slug]/layout.tsx`

**Interfaces:**
- `AuthPanel({ nextPath }: { nextPath: string })` calls login/register APIs and offers `Continua come ospite` linking to `nextPath`.
- `ProfileForm({ user })` updates `/api/profile` and logs out via `/api/auth/logout`.
- Client navigation consumes serialized session state `{ role, firstName } | null`, never password/session token.

- [ ] **Step 1: Creare pagina accesso mobile-first**

Presentare due schede commutabili “Accedi” e “Crea account”; mantenere sempre visibile “Continua come ospite”. Usare campi `autocomplete` corretti, errori `role="alert"`, pulsante disabilitato durante invio e redirect restituito dal server.

- [ ] **Step 2: Creare profilo essenziale**

Mostrare nome, cognome, telefono ed email, con “Salva dati” e “Esci”. Nessun indirizzo, pagamento o preferenza.

- [ ] **Step 3: Collegare la navigazione cliente**

Il layout legge `getCurrentUser()` e passa solo un `ClientAccountView` ai componenti. La barra mostra `Accedi` per ospite, `Profilo` per cliente e `Ordini` per ristoratore. Su desktop l’intestazione usa le stesse destinazioni.

- [ ] **Step 4: Verificare Task 4**

Run: `npm run build`
Expected: compilazione e controllo tipi completati senza errori.

Manuale a 390×844: `/accedi` mostra accesso, registrazione e ospite senza scorrimento orizzontale; la navigazione resta utilizzabile al 200% di zoom.

---

### Task 5: Checkout precompilato e collegamento sicuro degli ordini

**Files:**
- Create: `src/lib/checkout-profile.ts`
- Create: `src/lib/checkout-profile.test.ts`
- Modify: `src/app/r/[slug]/checkout/page.tsx`
- Modify: `src/components/client/CheckoutForm.tsx`
- Modify: `src/app/api/orders/route.ts`
- Modify: `src/lib/orders.ts`

**Interfaces:**
- Produces: `CheckoutCustomer = { firstName: string; lastName: string; phone: string; email: string }` e `toCheckoutCustomer(user): CheckoutCustomer`.
- `CheckoutForm` accepts `initialCustomer: CheckoutCustomer`.
- `createOrder(slug, input, userId?: string)` associa `Customer.userId` esclusivamente dal server.

- [ ] **Step 1: Scrivere test fallente di precompilazione**

```ts
test("il profilo cliente diventa il valore iniziale del checkout", () => {
  assert.deepEqual(toCheckoutCustomer({ firstName: " Anna ", lastName: "Verdi", phone: "333 1112222", email: "ANNA@EXAMPLE.IT" }), {
    firstName: "Anna", lastName: "Verdi", phone: "333 1112222", email: "anna@example.it",
  });
});
test("senza profilo il checkout parte vuoto", () => {
  assert.deepEqual(toCheckoutCustomer(null), { firstName: "", lastName: "", phone: "", email: "" });
});
```

- [ ] **Step 2: Verificare il fallimento atteso**

Run: `npx tsx --test src/lib/checkout-profile.test.ts`
Expected: FAIL perché `checkout-profile.ts` non esiste.

- [ ] **Step 3: Implementare precompilazione e ordine**

La pagina checkout legge `getCurrentUser`; usa il profilo solo quando `role === "CUSTOMER"`. `CheckoutForm` inizializza i quattro `useState` da `initialCustomer` e mostra “Dati caricati dal tuo profilo” senza bloccare le modifiche.

La route ordine legge la sessione e passa soltanto l’eventuale `user.id` cliente a `createOrder`. Dentro la transazione, il record `Customer` viene creato con `userId` e con i dati del payload validato; nessun `userId` del JSON viene letto.

- [ ] **Step 4: Verificare Task 5**

Run: `npx tsx --test src/lib/checkout-profile.test.ts src/lib/auth-validation.test.ts src/lib/auth.test.ts src/lib/password.test.ts`
Expected: tutti i test PASS.

Run: `npm run build`
Expected: compilazione e tipi completati senza errori.

---

### Task 6: Vista ristoratore mobile compatta e desktop completa

**Files:**
- Modify: `src/app/admin/layout.tsx`
- Modify: `src/app/admin/ordini/page.tsx`
- Modify: `src/components/admin/AdminSidebar.tsx`
- Modify: `src/components/admin/OrderBoard.tsx`
- Modify: `src/components/admin/OrderCard.tsx`
- Create: `src/components/admin/MobileOrderCard.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- `OrderBoard` continua a possedere aggiornamento, filtri, conferma e stampa.
- `MobileOrderCard` consumes `order`, `today`, `busy`, `onConfirm`, `onPrint`; non esegue fetch autonomi.
- Desktop `OrderCard` mantiene dettaglio completo e riceve le stesse callback.

- [ ] **Step 1: Implementare la scheda mobile**

Mostrare `pickupTime` in grande, `#orderNumber`, nome e telefono, totale quantità, elenco compatto dei nomi piatto e stato. Per `NUOVO` mostrare `Conferma ricevuto`; dopo la conferma mostrare “Confermato”. Un controllo “Dettagli” espande note, opzioni, totale e stampa senza cambiare pagina.

- [ ] **Step 2: Separare layout mobile e desktop**

Sotto `lg`, nascondere sidebar e filtri secondari, usare una sola colonna e `MobileOrderCard`. Da `lg` in su mantenere sidebar, filtri, aggiornamento e `OrderCard` a due colonne. Non duplicare fetch o stato: entrambe le presentazioni derivano dall’array `orders` di `OrderBoard`.

- [ ] **Step 3: Gestire redirect di ruolo**

Le pagine admin catturano l’assenza di sessione tramite un helper di pagina e reindirizzano a `/accedi?next=/admin/ordini`; le API admin restituiscono `401` per sessione assente e `403` per ruolo errato. Non usare lo slug pubblico per autorizzare.

- [ ] **Step 4: Verificare Task 6**

Manuale a 390×844: ogni ordine mostra ora, cliente e conferma senza scorrimento orizzontale; confermare un ordine aggiorna il badge a “Confermato”; i dettagli e la stampa restano raggiungibili.

Manuale a 1280×800: filtri, cliente, telefono, prodotti, totale e stampa sono visibili; la vista mostra due colonne quando lo spazio lo consente.

---

### Task 7: Reset isolato, percorso completo e documentazione

**Files:**
- Modify: `README.md`
- Modify: `CHECKLIST-NUOVO-RISTORANTE.md`

**Interfaces:**
- Consumes: tutti i flussi dei Task 1–6.
- Produces: istruzioni italiane per credenziali demo, account cliente, ospite e gestione mobile/desktop.

- [ ] **Step 1: Documentare i percorsi**

Aggiornare README con `/accedi`, `/profilo`, credenziali ristoratore demo, ordine ospite e differenza mobile/desktop. Rimuovere le frasi che dichiarano l’assenza di account e aggiornare la checklist senza promettere stampa automatica.

- [ ] **Step 2: Eseguire l’intera suite**

Run: `npx tsx --test src/lib/*.test.ts`
Expected: tutti i test PASS, inclusi quelli già presenti di ricerca menu e stati ordine.

- [ ] **Step 3: Verificare il seed senza cancellare il database locale**

Creare una copia temporanea della configurazione ambiente con `DATABASE_URL="file:/private/tmp/prenotazioni-ristorante-verifica.db"`, eseguire `npm run setup`, verificare che esistano ristorante, account ristoratore e ordini demo, quindi eliminare soltanto il database temporaneo esplicito.

- [ ] **Step 4: Eseguire la compilazione finale**

Run: `npm run build`
Expected: exit 0, nessun errore di tipo o compilazione.

- [ ] **Step 5: Verificare i cinque percorsi della specifica**

Eseguire in locale: ospite completo; registrazione cliente e checkout precompilato; login ristoratore mobile e conferma; login ristoratore desktop e stampa; logout e accessi incrociati negati. Non effettuare pagamenti né dichiarare automatica la stampa.
