import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /**
   * Radice del progetto per il tracciamento dei file.
   * Evita che Next.js risalga a cartelle superiori quando trova altri
   * file di lock nel computer di chi sviluppa.
   */
  outputFileTracingRoot: import.meta.dirname,

  images: {
    /**
     * Le immagini dimostrative sono SVG creati per questo progetto e
     * salvati in /public. Next.js blocca gli SVG per impostazione
     * predefinita: qui li autorizziamo, applicando comunque una policy
     * restrittiva che impedisce l'esecuzione di script al loro interno.
     *
     * Se sostituisci gli SVG con foto (JPG/PNG/WebP) puoi togliere
     * queste tre righe.
     */
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",

    // Quando userai immagini ospitate altrove (CDN, Cloudinary...),
    // aggiungi qui i domini consentiti.
    remotePatterns: [
      { protocol: "https", hostname: "**.public.blob.vercel-storage.com" },
    ],
  },
};

export default nextConfig;
