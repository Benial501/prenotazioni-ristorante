import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { AuthError, requireCustomerUser } from "@/lib/auth";
import { profileSchema } from "@/lib/auth-validation";
import { prisma } from "@/lib/db";

function view(user: { email: string; firstName: string; lastName: string; phone: string; role: string }) {
  return { email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, role: user.role };
}

export async function GET() {
  try {
    return NextResponse.json({ user: view(await requireCustomerUser()) });
  } catch (error) {
    const status = error instanceof AuthError ? error.status : 500;
    return NextResponse.json({ errors: [status === 500 ? "Errore temporaneo." : error instanceof Error ? error.message : "Accesso negato."] }, { status });
  }
}

export async function PATCH(request: Request) {
  try {
    const current = await requireCustomerUser();
    const parsed = profileSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ errors: parsed.error.issues.map((i) => i.message) }, { status: 400 });
    const user = await prisma.user.update({ where: { id: current.id }, data: parsed.data });
    return NextResponse.json({ user: view(user) });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ errors: ["Questa email è già registrata."] }, { status: 409 });
    }
    const status = error instanceof AuthError ? error.status : 500;
    return NextResponse.json({ errors: [status === 500 ? "Errore temporaneo." : error instanceof Error ? error.message : "Accesso negato."] }, { status });
  }
}
