import { mkdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle as drizzlePglite } from "drizzle-orm/pglite";
import { drizzle as drizzlePg } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema/index";

const here = dirname(fileURLToPath(import.meta.url));

export type Db = Awaited<ReturnType<typeof createDb>>;
export type Schema = typeof schema;

let singleton: Promise<Db> | undefined;
let pglite: PGlite | undefined;

export function workspaceRoot(start = process.cwd()) {
  let dir = start;
  while (dir !== dirname(dir)) {
    if (existsSync(join(dir, "pnpm-workspace.yaml"))) return dir;
    dir = dirname(dir);
  }
  return start;
}

export async function applyMigrations(exec: (sql: string) => Promise<unknown>) {
  const sql = readFileSync(join(here, "migrations/0001_init.sql"), "utf8");
  await exec(sql);
}

export async function createDb(options?: { dataDir?: string; databaseUrl?: string; inMemory?: boolean }) {
  const databaseUrl = options?.databaseUrl ?? process.env.DATABASE_URL ?? "";
  if (databaseUrl.startsWith("postgres://") || databaseUrl.startsWith("postgresql://")) {
    const client = postgres(databaseUrl, { max: 10 });
    const db = drizzlePg(client, { schema });
    await applyMigrations((sql) => client.unsafe(sql));
    return db;
  }

  if (options?.inMemory) {
    pglite = new PGlite();
  } else {
    const dataDir = options?.dataDir ?? join(workspaceRoot(), ".data", "ledger");
    mkdirSync(dataDir, { recursive: true });
    pglite = new PGlite(dataDir);
  }
  await pglite.waitReady;
  const db = drizzlePglite(pglite, { schema });
  await applyMigrations((sql) => pglite!.exec(sql));
  return db;
}

export function getDb() {
  if (!singleton) {
    singleton = (async () => {
      const db = await createDb();
      if (process.env.DEMO_SEED !== "false") {
        const { seedDemo } = await import("./seeds/demo");
        await seedDemo(db);
      }
      return db;
    })();
  }
  return singleton;
}

export async function resetDbSingleton() {
  singleton = undefined;
  if (pglite) {
    await pglite.close();
    pglite = undefined;
  }
}

export { schema };
