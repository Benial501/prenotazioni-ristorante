import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminRestaurant } from "@/lib/admin-auth";
import { openingHoursSchema } from "@/lib/admin-validation";
import { timeToMinutes } from "@/lib/datetime";

/**
 * PUT /api/admin/hours
 * Salva giorni di apertura, fasce orarie e regole degli orari di ritiro.
 */
export async function PUT(request: Request) {
  const record = await requireAdminRestaurant();
  const parsed = openingHoursSchema.safeParse(await request.json());

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 },
    );
  }
  const data = parsed.data;

  // Una fascia deve chiudere dopo essere stata aperta.
  for (const day of data.days) {
    if (day.closed) continue;
    for (const range of day.ranges) {
      if (timeToMinutes(range.to) <= timeToMinutes(range.from)) {
        return NextResponse.json(
          {
            error: `L'orario di chiusura (${range.to}) deve essere successivo a quello di apertura (${range.from}).`,
          },
          { status: 400 },
        );
      }
    }
  }

  // Una riga per fascia oraria; i giorni chiusi hanno una riga con isClosed.
  const rows = data.days.flatMap((day) =>
    day.closed || day.ranges.length === 0
      ? [
          {
            restaurantId: record.id,
            weekday: day.weekday,
            opensAt: "00:00",
            closesAt: "00:00",
            label: "",
            isClosed: true,
          },
        ]
      : day.ranges.map((range) => ({
          restaurantId: record.id,
          weekday: day.weekday,
          opensAt: range.from,
          closesAt: range.to,
          label: range.label,
          isClosed: false,
        })),
  );

  await prisma.$transaction([
    prisma.openingHour.deleteMany({ where: { restaurantId: record.id } }),
    prisma.openingHour.createMany({ data: rows }),
    prisma.restaurant.update({
      where: { id: record.id },
      data: {
        slotIntervalMinutes: data.pickup.slotIntervalMinutes,
        preparationTimeMinutes: data.pickup.preparationTimeMinutes,
        maxOrdersPerSlot: data.pickup.maxOrdersPerSlot,
        maxDaysAhead: data.pickup.maxDaysAhead,
      },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
