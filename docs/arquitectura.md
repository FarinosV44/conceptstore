# Arquitectura

```
src/
  app/
    (tienda)/        portada, categorías, narrativas, ficha, búsqueda, cesta
    admin/           panel privado (protegido por middleware)
  db/                esquema Drizzle, conexión, migrador y seed
  domains/
    catalog/         consultas del catálogo y reglas de afirmaciones (claims)
    commerce/        reservas de pieza única (y Stripe, issue #9)
    editorial/       newsletter (y journal, issue #13)
    admin/           sesión, roles y acceso
    ai/              motor de catalogación (issue #7)
  components/        piezas de interfaz compartidas
  config/site.ts     marca, dominio y enlaces editables
drizzle/             migraciones SQL versionadas
tests/               vitest (incluye concurrencia contra Postgres real)
```

## Reglas de datos

- **Una ficha por objeto.** Categorías (`product_categories`) y ejes (`product_axes`) son relaciones. La categoría marcada `is_primary` define breadcrumb; la canonical es siempre `/pieza/<slug>`.
- **Participar en un eje exige un `rationale`.** Evita etiquetar piezas sin un motivo explícito.
- **Afirmaciones (`claims`).** Autoría, datación, procedencia y autenticidad se guardan con certeza `VERIFIED`, `HYPOTHESIS`, `INTERPRETATION` o `UNKNOWN`, más evidencia y fuentes. La ficha solo presenta como dato lo verificado; si no hay nada, dice «Autor desconocido», «Datación no confirmada», etc.
- **Imágenes.** `DOCUMENTARY` (foto real, nunca alterada) y `AI_SCENE` (ambientación, rotulada y con aprobación humana obligatoria).
- **Piezas demo.** `is_demo = true` y stock 0. No se pueden reservar ni comprar y quedan fuera del sitemap.

## Pieza única sin doble venta

`reserveProduct` descuenta stock con un único `UPDATE ... WHERE stock >= 1 AND status = 'PUBLISHED'`. PostgreSQL bloquea la fila, así que de N checkouts simultáneos solo uno obtiene la reserva. Las reservas caducan (`RESERVATION_TTL_MINUTES`) y devuelven el stock; la conversión a venta es idempotente y solo se llamará tras verificar el pago en el webhook de Stripe.

## Seguridad

CSP estricta, HSTS, `nosniff`, cookies httpOnly, roles, rate limit en login y newsletter, honeypot anti-bot, `noindex` en panel y mientras `ALLOW_INDEXING` no sea `true`, y bloqueo de claves live de Stripe salvo `STRIPE_LIVE_ENABLED=true`. Registro de auditoría en `audit_logs`.
