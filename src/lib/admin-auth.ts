import { requireRestaurantUser } from "./auth";
import { getRestaurantRecord } from "./restaurant";
import { AuthError } from "./auth";
import { redirect } from "next/navigation";

/** Accesso centralizzato al ristorante associato alla sessione corrente. */

export class AdminAccessError extends Error {
  constructor(message = "Ristorante non trovato.") {
    super(message);
    this.name = "AdminAccessError";
  }
}

/**
 * Ristorante gestito dall'area amministrativa.
 * Nella BETA è sempre quello indicato in NEXT_PUBLIC_RESTAURANT_SLUG.
 */
export async function requireAdminRestaurant() {
  const user = await requireRestaurantUser();
  if (!user.restaurantId || !user.restaurant) {
    throw new AdminAccessError("Account ristoratore non associato a un locale.");
  }
  const restaurant = await getRestaurantRecord(user.restaurant.slug);
  if (!restaurant || restaurant.id !== user.restaurantId) {
    throw new AdminAccessError("Ristorante associato non disponibile.");
  }
  return restaurant;
}

export async function requireAdminPageRestaurant() {
  try {
    return await requireAdminRestaurant();
  } catch (error) {
    if (error instanceof AuthError) redirect("/accedi?next=/admin/ordini");
    throw error;
  }
}

export function adminAccessStatus(error: unknown): 401 | 403 | null {
  if (error instanceof AuthError) return error.status;
  if (error instanceof AdminAccessError) return 403;
  return null;
}
