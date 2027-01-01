import "../infrastructure/loadEnv.js";
import { Pool } from "pg";

/**
 * Pool contra TEST_DATABASE_URL, nunca contra la base real: falla pronto si no está puesta o si es la
 * misma que DATABASE_URL, para no vaciar datos de verdad.
 */
export function createTestPool(): Pool {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error("Falta TEST_DATABASE_URL (mira backend/.env.example).");
  if (url === process.env.DATABASE_URL) throw new Error("TEST_DATABASE_URL no puede ser la base real.");
  const pool = new Pool({ connectionString: url });
  pool.on("error", (err) => console.error("Error en un cliente inactivo del pool de test", err));
  return pool;
}

export async function resetDatabase(pool: Pool): Promise<void> {
  await pool.query("truncate table goals, area_colors cascade");
}
