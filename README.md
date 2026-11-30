# OBJETA · concept store y galería

Tienda de arte original, objetos de diseño, mobiliario vintage y antigüedades, con una segunda navegación curatorial por seis narrativas: Territorio, Cuerpo, Memoria, Periferias, Materia y Diálogos.

> El nombre OBJETA y el dominio arteyobjetos.es son **provisionales**. No se han verificado ni la disponibilidad del dominio ni el registro de la marca (issue #2).

Roadmap: issue #21.

## Puesta en marcha local

Requisitos: Node 20+ y PostgreSQL 15+.

```bash
cp .env.example .env          # rellena SESSION_SECRET y SEED_ADMIN_PASSWORD
npm install
npm run db:migrate            # aplica drizzle/*.sql
npm run db:seed               # categorías, ejes, usuario admin y 8 piezas DEMO ficticias
npm run dev                   # http://localhost:3000
```

Panel: `http://localhost:3000/admin`, con el usuario de `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.

Si no tienes Postgres local:

```bash
docker run -d --name objeta-db -e POSTGRES_USER=objeta -e POSTGRES_PASSWORD=objeta -e POSTGRES_DB=objeta -p 5432:5432 postgres:16
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run lint` / `npm run typecheck` | ESLint y TypeScript |
| `npm test` | Tests (necesita la base de datos con migraciones) |
| `npm run build` | Build de producción |
| `npm run db:generate` | Genera una migración tras cambiar `src/db/schema.ts` |
| `npm run db:migrate` | Aplica migraciones |
| `npm run db:seed` | Datos de demostración |

## Despliegue

1. Crea una base de datos Postgres gestionada (Supabase, Neon o similar) y copia su `DATABASE_URL`.
2. En Vercel (u otro host Node), importa el repositorio y define las variables de `.env.example`. `SESSION_SECRET` se genera con `openssl rand -base64 48`.
3. Ejecuta `npm run db:migrate` contra la base de producción antes del primer despliegue y en cada cambio de esquema.
4. No pongas `ALLOW_INDEXING=true` hasta tener dominio definitivo, textos legales revisados (issue #12) y catálogo real.
5. Stripe se queda en modo test hasta autorización expresa, claves live y revisión jurídica (issue #9).

## Documentación

- [Arquitectura y reglas de datos](docs/arquitectura.md)
- [ADR 0001 · Stack](docs/adr/0001-stack.md)

## Principios que el código hace cumplir

- Nada se publica sin revisión humana.
- No se inventan autores, fechas, procedencias ni autenticidad: lo no documentado se dice.
- Las fotos documentales nunca se alteran; las ambientaciones IA se rotulan.
- Una pieza única no se puede vender dos veces (test de concurrencia en `tests/reservations.test.ts`).
