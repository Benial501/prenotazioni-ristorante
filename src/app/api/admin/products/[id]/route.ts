import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminRestaurant } from "@/lib/admin-auth";
import { productSchema } from "@/lib/admin-validation";

/**
 * PUT    /api/admin/products/[id]   salva il prodotto (dati + opzioni)
 * PATCH  /api/admin/products/[id]   modifiche rapide: { available } o { move }
 * DELETE /api/admin/products/[id]   elimina il prodotto
 *
 * Nel salvataggio completo i gruppi di opzioni vengono ricreati da zero:
 * è la strada più semplice e non lascia mai dati incoerenti. Gli ordini
 * già effettuati non ne risentono, perché conservano una copia delle
 * personalizzazioni scelte al momento dell'acquisto.
 */

async function findProduct(id: string, restaurantId: string) {
  return prisma.product.findFirst({ where: { id, restaurantId } });
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const record = await requireAdminRestaurant();

  const existing = await findProduct(id, record.id);
  if (!existing) {
    return NextResponse.json({ error: "Prodotto non trovato." }, { status: 404 });
  }

  const parsed = productSchema.safeParse(await request.json());
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const data = parsed.data;

  const category = await prisma.category.findFirst({
    where: { id: data.categoryId, restaurantId: record.id },
  });
  if (!category) {
    return NextResponse.json({ error: "Categoria non valida." }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.productOptionGroup.deleteMany({ where: { productId: existing.id } }),
    prisma.product.update({
      where: { id: existing.id },
      data: {
        name: data.name,
        description: data.description,
        basePrice: data.price,
        categoryId: category.id,
        imageUrl: data.imageUrl,
        badge: data.badge,
        allergens: data.allergens,
        available: data.available,
        minQuantity: data.minQuantity,
        maxQuantity: data.maxQuantity,
        optionGroups: {
          create: data.optionGroups.map((group, groupIndex) => ({
            name: group.name,
            helpText: group.helpText,
            type: group.type,
            required: group.type === "VARIANT" ? true : group.required,
            minSelect: group.type === "VARIANT" ? 1 : group.minSelect,
            maxSelect: group.type === "VARIANT" ? 1 : group.maxSelect,
            sortOrder: groupIndex,
            options: {
              create: group.options.map((option, optionIndex) => ({
                name: option.name,
                priceDelta: option.price,
                isDefault: option.isDefault,
                available: option.available,
                sortOrder: optionIndex,
              })),
            },
          })),
        },
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const record = await requireAdminRestaurant();

  const product = await findProduct(id, record.id);
  if (!product) {
    return NextResponse.json({ error: "Prodotto non trovato." }, { status: 404 });
  }

  const body = await request.json();

  if (body.move === "up" || body.move === "down") {
    const neighbour = await prisma.product.findFirst({
      where: {
        categoryId: product.categoryId,
        sortOrder:
          body.move === "up"
            ? { lt: product.sortOrder }
            : { gt: product.sortOrder },
      },
      orderBy: { sortOrder: body.move === "up" ? "desc" : "asc" },
    });

    if (neighbour) {
      await prisma.$transaction([
        prisma.product.update({
          where: { id: product.id },
          data: { sortOrder: neighbour.sortOrder },
        }),
        prisma.product.update({
          where: { id: neighbour.id },
          data: { sortOrder: product.sortOrder },
        }),
      ]);
    }
    return NextResponse.json({ ok: true });
  }

  if (typeof body.available === "boolean") {
    await prisma.product.update({
      where: { id: product.id },
      data: { available: body.available },
    });
    return NextResponse.json({ ok: true, available: body.available });
  }

  return NextResponse.json({ error: "Nessuna modifica valida." }, { status: 400 });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const record = await requireAdminRestaurant();

  const product = await findProduct(id, record.id);
  if (!product) {
    return NextResponse.json({ error: "Prodotto non trovato." }, { status: 404 });
  }

  await prisma.product.delete({ where: { id: product.id } });
  return NextResponse.json({ ok: true });
}
