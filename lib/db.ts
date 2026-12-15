import sql from "mssql";

declare global {
  var __mssqlPoolPromise: Promise<sql.ConnectionPool> | undefined;
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.AZURE_SQL_CONNECTION_STRING?.trim());
}

/**
 * Returns a cached Azure SQL connection pool suitable for Next.js API routes.
 */
export async function getDbPool(): Promise<sql.ConnectionPool> {
  const connectionString = process.env.AZURE_SQL_CONNECTION_STRING;
  if (!connectionString) {
    throw new Error(
      "AZURE_SQL_CONNECTION_STRING is not configured in the environment."
    );
  }

  if (!globalThis.__mssqlPoolPromise) {
    globalThis.__mssqlPoolPromise = sql.connect(connectionString).catch((err) => {
      globalThis.__mssqlPoolPromise = undefined;
      throw err;
    });
  }

  return globalThis.__mssqlPoolPromise;
}

export type ConnectionPool = sql.ConnectionPool;
export { sql };
