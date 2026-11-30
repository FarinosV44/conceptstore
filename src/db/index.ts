import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export function createDb(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL no está definida");
  // Con el pooler de Supabase en modo transacción (puerto 6543):
  // - prepare: false, porque no admite sentencias preparadas.
  // - max_pipeline: 1, porque no admite encadenar varias consultas en una conexión:
  //   la respuesta se pierde y la consulta se queda colgada (rompía el build de la portada).
  const client = postgres(url, {
    max: Number(process.env.DB_POOL_MAX ?? 5),
    prepare: false,
    max_pipeline: 1,
  });
  return { db: drizzle(client, { schema }), client };
}

export type Db = ReturnType<typeof createDb>["db"];

const g = globalThis as unknown as { __objetaDb?: Db };

/** Conexión compartida (perezosa) para la aplicación. */
export function getDb(): Db {
  if (!g.__objetaDb) g.__objetaDb = createDb().db;
  return g.__objetaDb;
}
