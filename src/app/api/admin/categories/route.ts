import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminRestaurant } from "@/lib/admin-auth";
import { categorySchema } from "@/lib/admin-validation";
import { slugify } from "@/lib/slug";

/** POST /api/admin/categories — crea una nuova categoria del menu. */
export async function POST(request: Request) {
  const record = await requireAdminRestaurant();
  const parsed = categorySchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }

  const last = await prisma.category.findFirst({
    where: { restaurantId: record.id },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  // Lo slug deve essere unico all'interno del ristorante.
  const base = slugify(parsed.data.name) || "categoria";
  let slug = base;
  let attempt = 2;
  while (
    await prisma.category.findFirst({
      where: { restaurantId: record.id, slug },
      select: { id: true },
    })
  ) {
    slug = `${base}-${attempt++}`;
  }

  const category = await prisma.category.create({
    data: {
      restaurantId: record.id,
      name: parsed.data.name,
      slug,
      emoji: parsed.data.emoji,
      description: parsed.data.description,
      active: parsed.data.active,
      sortOrder: (last?.sortOrder ?? -1) + 1,
    },
  });

  return NextResponse.json({ category }, { status: 201 });
}
