import { Router } from "express";
import type { AppDatabase } from "../db.js";
import { getBook, listBooks } from "../services/libraryService.js";

export function createBooksRouter(db: AppDatabase): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json(listBooks(db));
  });

  router.get("/:id", (req, res, next) => {
    try {
      res.json(getBook(db, req.params.id));
    } catch (error) {
      next(error);
    }
  });

  return router;
}
