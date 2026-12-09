import cors from "cors";
import express, {
  type Express,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import type { ServerConfig } from "./config.js";
import type { AppDatabase } from "./db.js";
import { createBooksRouter } from "./routes/books.js";
import { createLibraryRouter } from "./routes/library.js";
import { NotFoundError } from "./services/libraryService.js";
import { ValidationError } from "./validation.js";

export function createApp(db: AppDatabase, config: ServerConfig): Express {
  const app = express();

  app.use(cors({ origin: config.corsOrigin }));
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/api/books", createBooksRouter(db));
  app.use("/api/library", createLibraryRouter(db));

  app.use((_req, res) => {
    res.status(404).json({ error: "Маршрут не найден." });
  });

  app.use(
    (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
      if (error instanceof ValidationError) {
        res.status(error.statusCode).json({ error: error.message });
        return;
      }

      if (error instanceof NotFoundError) {
        res.status(404).json({ error: error.message });
        return;
      }

      if ((error as { type?: string }).type === "entity.parse.failed") {
        res.status(400).json({ error: "Некорректный JSON в теле запроса." });
        return;
      }

      console.error(error);
      res.status(500).json({ error: "Внутренняя ошибка сервера." });
    },
  );

  return app;
}
