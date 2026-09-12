/**
 * ═══════════════════════════════════════════════════════════════════
 *  SEED — POPOLAMENTO DEL DATABASE
 *
 *  Legge `config/restaurant.config.ts` e `config/menu.config.ts` e
 *  scrive tutto nel database.
 *
 *  Esegui:   npm run db:seed        (aggiorna il ristorante esistente)
 *            npm run db:reset       (cancella tutto e ricrea da zero)
 *
 *  ⚠️  `db:reset` cancella anche gli ordini di prova.
 * ═══════════════════════════════════════════════════════════════════
 */
import { PrismaClient } from "@prisma/client";
import { restaurantConfig } from "../config/restaurant.config";
import { menuConfig } from "../config/menu.config";
import type { OptionGroupConfig } from "../config/types";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

/** Euro (come scritti nella configurazione) → centesimi (database). */
const cents = (euro: number | undefined) => Math.round((euro ?? 0) * 100);

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Per VARIANT la scelta è sempre singola e obbligatoria. */
function normalizeGroup(group: OptionGroupConfig) {
  const isVariant = group.type === "VARIANT";
  return {
    required: isVariant ? true : (group.required ?? false),
    minSelect: isVariant ? 1 : (group.minSelect ?? (group.required ? 1 : 0)),
    maxSelect: isVariant ? 1 : (group.maxSelect ?? 0),
  };
}

async function main() {
  const onlineDatabase = /^postgres(?:ql)?:\/\//.test(process.env.DATABASE_URL ?? "");
  if (onlineDatabase && process.env.ONLINE_SEED !== "1") {
    throw new Error("Per il database online usa soltanto npm run db:seed:online.");
  }
  const cfg = restaurantConfig;
  console.log(`\n🍕  Popolamento del ristorante "${cfg.name}"...\n`);

  // ── 1. RISTORANTE ────────────────────────────────────────────────
  const data = {
    name: cfg.name,
    description: cfg.description,
    logoUrl: cfg.logoUrl,
    logoEmoji: cfg.logoEmoji,
    phone: cfg.phone,
    email: cfg.email,
    address: cfg.address,
    city: cfg.city,
    zipCode: cfg.zipCode,
    vatNumber: cfg.vatNumber,
    primaryColor: cfg.primaryColor,
    secondaryColor: cfg.secondaryColor,
    currency: cfg.currency,
    minimumOrder: cents(cfg.minimumOrder),
    serviceFee: cents(cfg.serviceFee),
    serviceFeeLabel: cfg.serviceFeeLabel,
    pickupEnabled: cfg.pickupEnabled,
    deliveryEnabled: cfg.deliveryEnabled,
    paymentMethodsJson: JSON.stringify(cfg.paymentMethods),
    messagesJson: JSON.stringify(cfg.messages),
    socialLinksJson: JSON.stringify(cfg.socialLinks),
    slotIntervalMinutes: cfg.pickup.slotIntervalMinutes,
    preparationTimeMinutes: cfg.pickup.preparationTimeMinutes,
    maxOrdersPerSlot: cfg.pickup.maxOrdersPerSlot,
    maxDaysAhead: cfg.pickup.maxDaysAhead,
    active: true,
  };

  const existing = await prisma.restaurant.findUnique({
    where: { slug: cfg.slug },
  });
  if (onlineDatabase && existing) {
    throw new Error("Il ristorante online esiste già: il seed non può sovrascrivere menu o impostazioni.");
  }

  const restaurant = existing
    ? await prisma.restaurant.update({ where: { slug: cfg.slug }, data })
    : await prisma.restaurant.create({
        data: {
          ...data,
          slug: cfg.slug,
          lastOrderNumber: cfg.startingOrderNumber,
        },
      });

  console.log(`   ✓ Ristorante: ${restaurant.name} (/r/${restaurant.slug})`);

  const demoEmail = (process.env.DEMO_RESTAURANT_EMAIL ?? "ristoratore@casanapoli.demo")
    .trim()
    .toLowerCase();
  const demoPassword = process.env.DEMO_RESTAURANT_PASSWORD ?? "demo-ristorante";
  const passwordHash = await hashPassword(demoPassword);
  await prisma.user.upsert({
    where: { email: demoEmail },
    update: {
      passwordHash,
      role: "RESTAURANT",
      firstName: "Casa Napoli",
      restaurantId: restaurant.id,
    },
    create: {
      email: demoEmail,
      passwordHash,
      role: "RESTAURANT",
      firstName: "Casa Napoli",
      restaurantId: restaurant.id,
    },
  });

  // ── 2. MENU (ricostruito da zero a ogni seed) ───────────────────
  await prisma.category.deleteMany({ where: { restaurantId: restaurant.id } });

  const usedSlugs = new Set<string>();
  const uniqueSlug = (name: string) => {
    const base = slugify(name);
    let slug = base;
    let n = 2;
    while (usedSlugs.has(slug)) slug = `${base}-${n++}`;
    usedSlugs.add(slug);
    return slug;
  };

  let productCount = 0;

  for (const [categoryIndex, categoryCfg] of menuConfig.entries()) {
    const category = await prisma.category.create({
      data: {
        restaurantId: restaurant.id,
        name: categoryCfg.name,
        slug: slugify(categoryCfg.name),
        description: categoryCfg.description ?? "",
        emoji: categoryCfg.emoji ?? "",
        sortOrder: categoryIndex,
        active: categoryCfg.active ?? true,
      },
    });

    for (const [productIndex, productCfg] of categoryCfg.products.entries()) {
      await prisma.product.create({
        data: {
          restaurantId: restaurant.id,
          categoryId: category.id,
          name: productCfg.name,
          slug: uniqueSlug(productCfg.name),
          description: productCfg.description ?? "",
          basePrice: cents(productCfg.price),
          imageUrl: productCfg.image ?? categoryCfg.defaultImage ?? "",
          badge: productCfg.badge ?? "",
          allergens: productCfg.allergens ?? "",
          available: productCfg.available ?? true,
          sortOrder: productIndex,
          minQuantity: productCfg.minQuantity ?? 1,
          maxQuantity: productCfg.maxQuantity ?? 20,
          optionGroups: {
            create: (productCfg.optionGroups ?? []).map((group, groupIndex) => {
              const rules = normalizeGroup(group);
              return {
                name: group.name,
                helpText: group.helpText ?? "",
                type: group.type,
                required: rules.required,
                minSelect: rules.minSelect,
                maxSelect: rules.maxSelect,
                sortOrder: groupIndex,
                options: {
                  create: group.options.map((option, optionIndex) => ({
                    name: option.name,
                    priceDelta: cents(option.price),
                    available: option.available ?? true,
                    isDefault: option.isDefault ?? false,
                    sortOrder: optionIndex,
                  })),
                },
              };
            }),
          },
        },
      });
      productCount++;
    }

    console.log(
      `   ✓ Categoria: ${categoryCfg.name} — ${categoryCfg.products.length} prodotti`,
    );
  }

  // ── 3. ORARI DI APERTURA ────────────────────────────────────────
  await prisma.openingHour.deleteMany({ where: { restaurantId: restaurant.id } });

  for (const day of cfg.openingHours) {
    if (day.ranges.length === 0) {
      await prisma.openingHour.create({
        data: {
          restaurantId: restaurant.id,
          weekday: day.weekday,
          opensAt: "00:00",
          closesAt: "00:00",
          label: "",
          isClosed: true,
        },
      });
      continue;
    }
    for (const range of day.ranges) {
      await prisma.openingHour.create({
        data: {
          restaurantId: restaurant.id,
          weekday: day.weekday,
          opensAt: range.from,
          closesAt: range.to,
          label: range.label ?? "",
          isClosed: false,
        },
      });
    }
  }
  console.log(`   ✓ Orari di apertura configurati`);

  // ── 4. CHIUSURE STRAORDINARIE ───────────────────────────────────
  await prisma.closure.deleteMany({ where: { restaurantId: restaurant.id } });
  for (const closure of cfg.closures) {
    await prisma.closure.create({
      data: {
        restaurantId: restaurant.id,
        date: closure.date,
        reason: closure.reason,
      },
    });
  }

  // ── 5. ORDINI DI ESEMPIO ────────────────────────────────────────
  //     Servono solo perché l'area ristorante non sia vuota durante
  //     una presentazione. Hanno numeri PRECEDENTI a quello di
  //     partenza, così il primo ordine che farai tu sarà il #1042.
  if (!existing) {
    await seedDemoOrders(restaurant.id, cfg.startingOrderNumber);
  }

  console.log(
    `\n✅  Fatto! ${productCount} prodotti in ${menuConfig.length} categorie.\n` +
      `    Sito cliente:    http://localhost:3000/r/${restaurant.slug}\n` +
      `    Area ristorante: http://localhost:3000/admin\n` +
      `    Accesso demo:    ${demoEmail}\n`,
  );
}

/* ─────────────────────────────────────────────────────────────────
   Ordini dimostrativi (dati completamente inventati)
   ───────────────────────────────────────────────────────────────── */
async function seedDemoOrders(restaurantId: string, startingNumber: number) {
  const products = await prisma.product.findMany({
    where: { restaurantId },
    include: { optionGroups: { include: { options: true } }, category: true },
  });

  const find = (name: string) => products.find((p) => p.name === name);
  const margherita = find("Margherita");
  const patatine = find("Patatine Fritte");
  const diavola = find("Diavola");
  const tiramisu = find("Tiramisù della Casa");

  if (!margherita || !patatine) return;

  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Rome",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

  const optionOf = (product: typeof margherita, groupName: string, optionName: string) => {
    const group = product?.optionGroups.find((g) => g.name === groupName);
    return group?.options.find((o) => o.name === optionName);
  };

  const familiare = optionOf(margherita, "Formato", "Familiare (32 cm)");
  const normale = optionOf(diavola ?? margherita, "Formato", "Normale");
  const burrata = optionOf(margherita, "Aggiungi extra", "Burrata");
  const senzaBasilico = optionOf(margherita, "Ingredienti da togliere", "Basilico");
  const porzioneGrande = optionOf(patatine, "Porzione", "Grande");

  const cliente1 = await prisma.customer.create({
    data: {
      firstName: "Giulia",
      lastName: "Bianchi",
      phone: "333 1122334",
      email: "giulia.bianchi@example.it",
    },
  });

  const unitMargherita =
    margherita.basePrice + (familiare?.priceDelta ?? 0) + (burrata?.priceDelta ?? 0);
  const unitPatatine = patatine.basePrice + (porzioneGrande?.priceDelta ?? 0);
  const subtotal = unitMargherita + unitPatatine;

  await prisma.order.create({
    data: {
      orderNumber: startingNumber, // #1041 → il tuo primo ordine sarà #1042
      restaurantId,
      customerId: cliente1.id,
      status: "NUOVO",
      pickupDate: today,
      pickupTime: "19:30",
      subtotal,
      serviceFee: 0,
      total: subtotal,
      paymentMethod: "PICKUP",
      notes: "Tagliare la pizza a spicchi, grazie.",
      items: {
        create: [
          {
            productId: margherita.id,
            productName: margherita.name,
            categoryName: margherita.category.name,
            quantity: 1,
            basePrice: margherita.basePrice,
            unitPrice: unitMargherita,
            lineTotal: unitMargherita,
            notes: "",
            sortOrder: 0,
            options: {
              create: [
                familiare && {
                  name: familiare.name,
                  type: "VARIANT",
                  groupName: "Formato",
                  price: familiare.priceDelta,
                  sortOrder: 0,
                },
                burrata && {
                  name: burrata.name,
                  type: "EXTRA",
                  groupName: "Aggiungi extra",
                  price: burrata.priceDelta,
                  sortOrder: 1,
                },
                senzaBasilico && {
                  name: senzaBasilico.name,
                  type: "REMOVAL",
                  groupName: "Ingredienti da togliere",
                  price: 0,
                  sortOrder: 2,
                },
              ].filter(Boolean) as {
                name: string;
                type: string;
                groupName: string;
                price: number;
                sortOrder: number;
              }[],
            },
          },
          {
            productId: patatine.id,
            productName: patatine.name,
            categoryName: patatine.category.name,
            quantity: 1,
            basePrice: patatine.basePrice,
            unitPrice: unitPatatine,
            lineTotal: unitPatatine,
            notes: "",
            sortOrder: 1,
            options: {
              create: porzioneGrande
                ? [
                    {
                      name: porzioneGrande.name,
                      type: "VARIANT",
                      groupName: "Porzione",
                      price: porzioneGrande.priceDelta,
                      sortOrder: 0,
                    },
                  ]
                : [],
            },
          },
        ],
      },
    },
  });

  // Un secondo ordine già completato, per mostrare lo storico.
  if (diavola && tiramisu) {
    const cliente2 = await prisma.customer.create({
      data: {
        firstName: "Marco",
        lastName: "Esposito",
        phone: "347 9988776",
        email: "",
      },
    });

    const unitDiavola = diavola.basePrice + (normale?.priceDelta ?? 0);
    const total2 = unitDiavola * 2 + tiramisu.basePrice;

    await prisma.order.create({
      data: {
        orderNumber: startingNumber - 1,
        restaurantId,
        customerId: cliente2.id,
        status: "RITIRATO",
        pickupDate: today,
        pickupTime: "12:30",
        subtotal: total2,
        serviceFee: 0,
        total: total2,
        paymentMethod: "PICKUP",
        notes: "",
        printedAt: new Date(),
        items: {
          create: [
            {
              productId: diavola.id,
              productName: diavola.name,
              categoryName: diavola.category.name,
              quantity: 2,
              basePrice: diavola.basePrice,
              unitPrice: unitDiavola,
              lineTotal: unitDiavola * 2,
              notes: "Ben cotta",
              sortOrder: 0,
              options: {
                create: normale
                  ? [
                      {
                        name: normale.name,
                        type: "VARIANT",
                        groupName: "Formato",
                        price: 0,
                        sortOrder: 0,
                      },
                    ]
                  : [],
              },
            },
            {
              productId: tiramisu.id,
              productName: tiramisu.name,
              categoryName: tiramisu.category.name,
              quantity: 1,
              basePrice: tiramisu.basePrice,
              unitPrice: tiramisu.basePrice,
              lineTotal: tiramisu.basePrice,
              notes: "",
              sortOrder: 1,
            },
          ],
        },
      },
    });
  }

  console.log(`   ✓ Due ordini di esempio creati per la demo`);
}

main()
  .catch((error) => {
    console.error("\n❌  Errore durante il seed:\n", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
