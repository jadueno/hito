import pg from "pg";

/** Los E2E empiezan con la base de datos de test vacía. Se niega a tocar otra que no sea la de test. */
export default async function globalSetup(): Promise<void> {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || !/test/.test(url)) throw new Error("TEST_DATABASE_URL tiene que apuntar a una base de datos de test.");
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query("truncate table goals cascade");
  await client.end();
}
