import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export function createDb(url = process.env.DATABASE_URL) {
  if (!url) throw new Error("DATABASE_URL no está definida");
  // prepare: false es necesario con el pooler de Supabase (modo transacción).
  const client = postgres(url, { max: Number(process.env.DB_POOL_MAX ?? 5), prepare: false });
  return { db: drizzle(client, { schema }), client };
}

export type Db = ReturnType<typeof createDb>["db"];

const g = globalThis as unknown as { __objetaDb?: Db };

/** Conexión compartida (perezosa) para la aplicación. */
export function getDb(): Db {
  if (!g.__objetaDb) g.__objetaDb = createDb().db;
  return g.__objetaDb;
}
