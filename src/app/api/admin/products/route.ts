import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminRestaurant } from "@/lib/admin-auth";
import { productSchema } from "@/lib/admin-validation";
import { slugify } from "@/lib/slug";

/** POST /api/admin/products — crea un nuovo prodotto con le sue opzioni. */
export async function POST(request: Request) {
  const record = await requireAdminRestaurant();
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

  const base = slugify(data.name) || "prodotto";
  let slug = base;
  let attempt = 2;
  while (
    await prisma.product.findFirst({
      where: { restaurantId: record.id, slug },
      select: { id: true },
    })
  ) {
    slug = `${base}-${attempt++}`;
  }

  const last = await prisma.product.findFirst({
    where: { categoryId: category.id },
    orderBy: { sortOrder: "desc" },
    select: { sortOrder: true },
  });

  const product = await prisma.product.create({
    data: {
      restaurantId: record.id,
      categoryId: category.id,
      name: data.name,
      slug,
      description: data.description,
      basePrice: data.price,
      imageUrl: data.imageUrl,
      badge: data.badge,
      allergens: data.allergens,
      available: data.available,
      minQuantity: data.minQuantity,
      maxQuantity: data.maxQuantity,
      sortOrder: (last?.sortOrder ?? -1) + 1,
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
  });

  return NextResponse.json({ product }, { status: 201 });
}
