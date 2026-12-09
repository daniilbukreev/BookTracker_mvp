import "dotenv/config";

export interface ServerConfig {
  port: number;
  corsOrigin: string;
  databasePath: string;
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): ServerConfig {
  const port = Number(env.PORT ?? 4000);

  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    throw new Error(`Некорректное значение PORT: ${env.PORT}`);
  }

  return {
    port,
    corsOrigin: env.CORS_ORIGIN ?? "*",
    databasePath: env.DATABASE_PATH ?? "data/booktracker.db",
  };
}
