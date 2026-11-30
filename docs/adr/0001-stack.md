# ADR 0001 · Stack técnico

Fecha: 30/11/2026 · Estado: aceptado · Issue: #1

## Contexto

Tienda de arte, diseño y antigüedades con catálogo pequeño pero valioso, mucho peso editorial, SEO como canal principal, panel privado con IA y Stripe Checkout. Lo mantiene un equipo muy pequeño.

## Decisión

- **Next.js 15 (App Router) + TypeScript + Tailwind 4.** SSR e ISR para SEO, rutas de servidor para webhooks de Stripe y para la IA, y tienda y panel en un único proyecto.
- **PostgreSQL** como fuente de verdad, compatible con Supabase o cualquier Postgres gestionado.
- **Drizzle ORM** con migraciones SQL versionadas en `drizzle/`.
- **Almacenamiento de imágenes** (issue #6/#8): bucket S3 compatible (Supabase Storage o Cloudflare R2) con originales inmutables y derivados en carpetas separadas.
- **Despliegue**: Hostinger (Node.js web app, plan Business o Cloud), con la base de datos fuera del host de la web, en Supabase. Hostinger solo ofrece MySQL en sus planes web. Ver `docs/despliegue-hostinger.md`.
- **Auth del panel**: usuario/contraseña con bcrypt, cookie de sesión firmada (JWT HS256, httpOnly) y roles ADMIN/EDITOR. El middleware bloquea `/admin`.

## Alternativas descartadas

- **Astro**: excelente para contenido, pero el panel con flujos de IA, autosave y webhooks pedía un framework de aplicación completo. Habría acabado con dos proyectos.
- **Shopify/headless SaaS**: limita el modelo de afirmaciones con certeza/evidencia, la pieza única con reservas propias y la doble navegación curatorial. Además, cuota mensual y comisiones.
- **Prisma**: era la primera opción, pero su motor binario se descarga desde un host externo en la instalación. Eso falla en entornos con red restringida y añade un binario al despliegue. Drizzle es JavaScript puro y genera SQL legible.

## Consecuencias

- La venta de piezas únicas se resuelve en la base de datos con un `UPDATE` condicional atómico (ver `src/domains/commerce/reservations.ts` y sus tests de concurrencia).
- El rate limit actual es en memoria: vale para una instancia. Con varias instancias hay que pasar a Redis/Upstash.
- Las colas de IA (issue #7) se implementarán con una tabla de trabajos en Postgres antes de introducir un servicio de colas.
