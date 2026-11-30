// Aplica las migraciones versionadas de ./drizzle (uso: npm run db:migrate)
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDb } from "./index";

const { db, client } = createDb();
await migrate(db, { migrationsFolder: "./drizzle" });
await client.end();
console.log("Migraciones aplicadas");
