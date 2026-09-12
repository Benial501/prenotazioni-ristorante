import { NextResponse } from "next/server";
import { createOrderSchema } from "@/lib/validation";
import { createOrder } from "@/lib/orders";
import { DEFAULT_RESTAURANT_SLUG } from "@/lib/restaurant";
import { getCurrentUser } from "@/lib/auth";

/**
 * POST /api/orders
 *
 * Crea un ordine.
 *
 * ⚠️  SICUREZZA: il browser invia solo identificativi e quantità.
 * Prezzi, totali, disponibilità e orario vengono ricalcolati e
 * riverificati qui dentro (vedi src/lib/orders.ts e src/lib/pricing.ts).
 */
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { errors: ["Richiesta non valida."] },
      { status: 400 },
    );
  }

  const payload = body as Record<string, unknown>;
  const slug =
    typeof payload?.slug === "string" ? payload.slug : DEFAULT_RESTAURANT_SLUG;

  const parsed = createOrderSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { errors: parsed.error.issues.map((issue) => issue.message) },
      { status: 400 },
    );
  }

  const user = await getCurrentUser();
  const result = await createOrder(
    slug,
    parsed.data,
    user?.role === "CUSTOMER" ? user.id : undefined,
  );

  if (!result.ok) {
    return NextResponse.json({ errors: result.errors }, { status: 400 });
  }

  return NextResponse.json(
    {
      orderNumber: result.order.orderNumber,
      order: result.order,
    },
    { status: 201 },
  );
}
