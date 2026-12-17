import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";
import { cache } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";

export const getDb = cache(() => {
  let connectionString: string | undefined;

  try {
    const { env } = getCloudflareContext() as { env: Record<string, any> };
    const hdConn: string | undefined = env?.HYPERDRIVE?.connectionString;

    // Gunakan HYPERDRIVE hanya jika bukan dummy lokal (127.0.0.1 / localhost)
    if (hdConn && !hdConn.includes("127.0.0.1") && !hdConn.includes("localhost")) {
      connectionString = hdConn;
    } else if (env?.DATABASE_URL || env?.DIRECT_URL) {
      connectionString = env.DATABASE_URL || env.DIRECT_URL;
    }
  } catch {
    // Fallback ke process.env jika di luar context Cloudflare
  }

  if (!connectionString) {
    connectionString = process.env.DATABASE_URL || process.env.DIRECT_URL;
  }

  if (!connectionString) {
    throw new Error("Connection string database tidak ditemukan sama sekali!");
  }

  const pool = new Pool({
    connectionString,
    max: 1,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    ssl: { rejectUnauthorized: false },
  });

  return drizzle({ client: pool, schema });
});