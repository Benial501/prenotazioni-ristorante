import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { registerSchema } from "@/lib/auth-validation";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  const parsed = registerSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  }
  try {
    const passwordHash = await hashPassword(parsed.data.password);
    const { password: _password, ...profile } = parsed.data;
    const user = await prisma.user.create({
      data: { ...profile, passwordHash, role: "CUSTOMER" },
    });
    await createSession(user.id);
    return NextResponse.json({
      user: { email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, role: user.role },
      redirectTo: "/profilo",
    }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return NextResponse.json({ errors: ["Questa email è già registrata. Accedi al tuo account."] }, { status: 409 });
    }
    return NextResponse.json({ errors: ["Non è stato possibile creare l’account. Riprova."] }, { status: 500 });
  }
}
