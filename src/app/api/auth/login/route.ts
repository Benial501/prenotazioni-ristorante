import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loginSchema, safeNextPath } from "@/lib/auth-validation";
import { verifyPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";

export async function POST(request: Request) {
  const parsed = loginSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ errors: parsed.error.issues.map((i) => i.message) }, { status: 400 });
  }
  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ errors: ["Email o password non corretti."] }, { status: 401 });
  }
  await createSession(user.id);
  return NextResponse.json({
    user: { email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone, role: user.role },
    redirectTo: user.role === "RESTAURANT" ? "/admin/ordini" : safeNextPath(parsed.data.next, "/profilo"),
  });
}
