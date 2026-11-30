# OBJETA · concept store y galería

Tienda de arte original, objetos de diseño, mobiliario vintage y antigüedades, con una segunda navegación curatorial por seis narrativas: Territorio, Cuerpo, Memoria, Periferias, Materia y Diálogos.

> Dominio: **www.arteyobjetos.es**. El nombre OBJETA sigue siendo provisional: falta verificar la marca en OEPM/EUIPO (issue #2).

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

Producción en Hostinger (Node.js web app) con base de datos PostgreSQL en Supabase. Paso a paso: [docs/despliegue-hostinger.md](docs/despliegue-hostinger.md).

## Documentación

- [Arquitectura y reglas de datos](docs/arquitectura.md)
- [ADR 0001 · Stack](docs/adr/0001-stack.md)
- [Despliegue en Hostinger](docs/despliegue-hostinger.md)

## Principios que el código hace cumplir

- Nada se publica sin revisión humana.
- No se inventan autores, fechas, procedencias ni autenticidad: lo no documentado se dice.
- Las fotos documentales nunca se alteran; las ambientaciones IA se rotulan.
- Una pieza única no se puede vender dos veces (test de concurrencia en `tests/reservations.test.ts`).
