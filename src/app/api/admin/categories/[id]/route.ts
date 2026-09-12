import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminRestaurant } from "@/lib/admin-auth";

/**
 * PATCH /api/admin/categories/[id]
 *   { name, emoji, description, active }   modifica i dati
 *   { move: "up" | "down" }                cambia la posizione nel menu
 *
 * DELETE /api/admin/categories/[id]
 *   Elimina la categoria e i suoi prodotti.
 */

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const record = await requireAdminRestaurant();

  const category = await prisma.category.findFirst({
    where: { id, restaurantId: record.id },
  });
  if (!category) {
    return NextResponse.json({ error: "Categoria non trovata." }, { status: 404 });
  }

  const body = await request.json();

  // Spostamento su/giù: si scambia la posizione con la categoria vicina.
  if (body.move === "up" || body.move === "down") {
    const neighbour = await prisma.category.findFirst({
      where: {
        restaurantId: record.id,
        sortOrder:
          body.move === "up"
            ? { lt: category.sortOrder }
            : { gt: category.sortOrder },
      },
      orderBy: { sortOrder: body.move === "up" ? "desc" : "asc" },
    });

    if (neighbour) {
      await prisma.$transaction([
        prisma.category.update({
          where: { id: category.id },
          data: { sortOrder: neighbour.sortOrder },
        }),
        prisma.category.update({
          where: { id: neighbour.id },
          data: { sortOrder: category.sortOrder },
        }),
      ]);
    }
    return NextResponse.json({ ok: true });
  }

  const updated = await prisma.category.update({
    where: { id: category.id },
    data: {
      ...(typeof body.name === "string" && body.name.trim()
        ? { name: body.name.trim() }
        : {}),
      ...(typeof body.emoji === "string" ? { emoji: body.emoji.trim() } : {}),
      ...(typeof body.description === "string"
        ? { description: body.description.trim() }
        : {}),
      ...(typeof body.active === "boolean" ? { active: body.active } : {}),
    },
  });

  return NextResponse.json({ category: updated });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const record = await requireAdminRestaurant();

  const category = await prisma.category.findFirst({
    where: { id, restaurantId: record.id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) {
    return NextResponse.json({ error: "Categoria non trovata." }, { status: 404 });
  }

  await prisma.category.delete({ where: { id: category.id } });
  return NextResponse.json({ ok: true, deletedProducts: category._count.products });
}
