import { redirect } from "next/navigation";
import { DEFAULT_RESTAURANT_SLUG } from "@/lib/restaurant";

/** Scorciatoia comoda durante le presentazioni: /demo apre subito il menu. */
export default function DemoRedirect() {
  redirect(`/r/${DEFAULT_RESTAURANT_SLUG}/menu`);
}
