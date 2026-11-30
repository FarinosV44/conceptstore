import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// CSP estricta; Stripe Checkout es hospedado (redirección), no necesita script en la página.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self' https://checkout.stripe.com",
].join("; ");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Hostinger fuerza output "standalone"; se declara también aquí para builds locales equivalentes.
  output: "standalone",
  // Dominio sin www -> www (una sola versión canónica para SEO).
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "arteyobjetos.es" }],
        destination: "https://www.arteyobjetos.es/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=()" },
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
        ],
      },
    ];
  },
};

export default nextConfig;
