import { NextResponse } from "next/server";
import { adminAccessStatus, requireAdminRestaurant } from "@/lib/admin-auth";
import { inspectProductPhoto, MAX_PRODUCT_PHOTO_BYTES, ProductPhotoError } from "@/lib/product-photo";
import { saveProductPhoto } from "@/lib/product-photo-storage";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const restaurant = await requireAdminRestaurant();
    const formData = await request.formData();
    const photo = formData.get("photo");
    if (!(photo instanceof File)) {
      return NextResponse.json({ error: "Scegli una fotografia da caricare." }, { status: 400 });
    }
    if (photo.size > MAX_PRODUCT_PHOTO_BYTES) {
      return NextResponse.json({ error: "La fotografia supera il limite di 4 MB." }, { status: 400 });
    }

    const bytes = new Uint8Array(await photo.arrayBuffer());
    const info = inspectProductPhoto(bytes, photo.type);
    return NextResponse.json({
      imageUrl: await saveProductPhoto(bytes, info.extension, restaurant.id),
    }, { status: 201 });
  } catch (error) {
    if (error instanceof ProductPhotoError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    const status = adminAccessStatus(error);
    if (status) {
      return NextResponse.json(
        { error: status === 401 ? "Accedi per continuare." : "Accesso non consentito." },
        { status },
      );
    }
    throw error;
  }
}
