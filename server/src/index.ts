import { loadConfig } from "./config.js";
import { createApp } from "./app.js";
import { createDatabase } from "./db.js";

const config = loadConfig();
const db = createDatabase(config.databasePath);
const app = createApp(db, config);

const server = app.listen(config.port, () => {
  console.log(`BookTracker API: http://localhost:${config.port}/api`);
  console.log(`CORS origin: ${config.corsOrigin}`);
  console.log(`База данных: ${config.databasePath}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
