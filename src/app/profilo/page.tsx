import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/auth/ProfileForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata = { title: "Il tuo profilo" };

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/accedi?next=/profilo");
  if (user.role === "RESTAURANT") redirect("/admin/ordini");
  return <main className="min-h-dvh bg-canvas px-4 py-8"><div className="mx-auto max-w-lg"><h1 className="text-3xl">I tuoi dati</h1><p className="mb-6 mt-2 text-muted">Li useremo per compilare più velocemente il prossimo ordine.</p><ProfileForm user={{ email: user.email, firstName: user.firstName, lastName: user.lastName, phone: user.phone }} /></div></main>;
}
