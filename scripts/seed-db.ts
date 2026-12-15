import fs from "node:fs";
import path from "node:path";
import sql from "mssql";
import { seedDatabase } from "../lib/seed-db.ts";

function loadEnvLocal(): void {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

async function main(): Promise<void> {
  loadEnvLocal();
  const connectionString = process.env.AZURE_SQL_CONNECTION_STRING;
  if (!connectionString) {
    throw new Error("Missing AZURE_SQL_CONNECTION_STRING in .env.local or env.");
  }

  console.log("Connecting to Azure SQL to seed MIND dataset...");
  const pool = await sql.connect(connectionString);
  try {
    await seedDatabase(pool, { resetAll: true });
    const counts = await pool.request().query(`
      SELECT
        (SELECT COUNT(*) FROM dbo.users) AS users,
        (SELECT COUNT(*) FROM dbo.posts) AS posts,
        (SELECT COUNT(*) FROM dbo.topic_trends) AS trends,
        (SELECT COUNT(*) FROM dbo.interactions) AS interactions
    `);
    console.log("Seeded Azure SQL successfully:", counts.recordset[0]);
  } finally {
    await pool.close();
  }
}

main().catch((err) => {
  console.error("Database seeding failed:", err);
  process.exit(1);
});
