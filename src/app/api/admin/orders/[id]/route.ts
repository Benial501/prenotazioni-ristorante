import { NextResponse } from "next/server";
import { adminAccessStatus, requireAdminRestaurant } from "@/lib/admin-auth";
import { markOrderPrinted, updateOrderStatus } from "@/lib/orders";
import { ORDER_STATUSES } from "@/lib/order-status";
import type { OrderStatus } from "@/types";

/**
 * PATCH /api/admin/orders/[id]
 *
 * Corpo accettato:
 *   { "status": "IN_PREPARAZIONE" }   cambia lo stato dell'ordine
 *   { "printed": true }               segna la comanda come stampata
 */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    return await updateRestaurantOrder(request, params);
  } catch (error) {
    const status = adminAccessStatus(error);
    if (status) return NextResponse.json({ error: status === 401 ? "Accedi per continuare." : "Accesso non consentito." }, { status });
    throw error;
  }
}

async function updateRestaurantOrder(
  request: Request,
  params: Promise<{ id: string }>,
) {
  const { id } = await params;
  const record = await requireAdminRestaurant();

  let body: { status?: string; printed?: boolean };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Richiesta non valida." }, { status: 400 });
  }

  if (body.printed) {
    const updated = await markOrderPrinted(record.id, id);
    if (!updated) {
      return NextResponse.json({ error: "Ordine non trovato." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  }

  if (!body.status || !ORDER_STATUSES.includes(body.status as OrderStatus)) {
    return NextResponse.json(
      { error: "Stato dell'ordine non valido." },
      { status: 400 },
    );
  }

  const updated = await updateOrderStatus(
    record.id,
    id,
    body.status as OrderStatus,
  );
  if (!updated) {
    return NextResponse.json({ error: "Ordine non trovato." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, status: updated.status });
}
