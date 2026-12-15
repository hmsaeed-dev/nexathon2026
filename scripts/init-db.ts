import fs from "node:fs";
import path from "node:path";
import sql from "mssql";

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

  const schemaPath = path.resolve(process.cwd(), "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  console.log("Connecting to Azure SQL...");
  const pool = await sql.connect(connectionString);
  try {
    await pool.request().batch(schemaSql);
    const tables = await pool.request().query(`
      SELECT name FROM sys.tables ORDER BY name;
    `);
    console.log(
      "Schema initialized. Tables:",
      tables.recordset.map((r: { name: string }) => r.name).join(", ")
    );
  } finally {
    await pool.close();
  }
}

main().catch((err) => {
  console.error("Database initialization failed:", err);
  process.exit(1);
});
