import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminRestaurant } from "@/lib/admin-auth";
import { settingsSchema } from "@/lib/admin-validation";

/** PUT /api/admin/settings — salva i dati e il branding del ristorante. */
export async function PUT(request: Request) {
  const record = await requireAdminRestaurant();
  const parsed = settingsSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const data = parsed.data;

  await prisma.restaurant.update({
    where: { id: record.id },
    data: {
      name: data.name,
      description: data.description,
      phone: data.phone,
      email: data.email,
      address: data.address,
      city: data.city,
      zipCode: data.zipCode,
      vatNumber: data.vatNumber,
      logoUrl: data.logoUrl || null,
      logoEmoji: data.logoEmoji,
      primaryColor: data.primaryColor,
      secondaryColor: data.secondaryColor,
      minimumOrder: data.minimumOrder,
      serviceFee: data.serviceFee,
      serviceFeeLabel: data.serviceFeeLabel,
      paymentMethodsJson: JSON.stringify(data.paymentMethods),
      messagesJson: JSON.stringify(data.messages),
    },
  });

  return NextResponse.json({ ok: true });
}
