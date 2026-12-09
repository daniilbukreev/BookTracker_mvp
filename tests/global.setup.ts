import { readdirSync, rmSync } from "node:fs";

// Удаляем базы прошлых E2E-прогонов (best effort: файл может быть ещё
// заблокирован завершающимся сервером — тогда просто пропускаем его).
export default function globalSetup() {
  let files: string[] = [];

  try {
    files = readdirSync("server/data");
  } catch {
    return;
  }

  for (const file of files) {
    if (!file.startsWith("e2e-")) continue;
    try {
      rmSync(`server/data/${file}`, { force: true });
    } catch {
      // файл занят — удалится при следующем прогоне
    }
  }
}
