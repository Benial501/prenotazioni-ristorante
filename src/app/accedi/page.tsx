import { redirect } from "next/navigation";
import { AuthPanel } from "@/components/auth/AuthPanel";
import { getCurrentUser } from "@/lib/auth";
import { customerNextPath, safeNextPath } from "@/lib/auth-validation";

export const metadata = { title: "Accedi" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next, "/demo");
  const user = await getCurrentUser();
  if (user) redirect(user.role === "RESTAURANT" ? "/admin/ordini" : customerNextPath(nextPath));
  return <main className="min-h-dvh bg-canvas px-4 py-8 sm:py-14"><div className="mx-auto mb-6 max-w-md"><p className="text-sm font-semibold text-brand">Casa Napoli</p><h1 className="mt-1 text-3xl">Bentornato</h1><p className="mt-2 text-muted">Accedi per trovare i tuoi dati già pronti, oppure ordina senza account.</p></div><AuthPanel nextPath={nextPath} /></main>;
}
