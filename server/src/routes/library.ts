import { Router } from "express";
import type { AppDatabase } from "../db.js";
import {
  createLibraryEntry,
  deleteLibraryEntry,
  listLibraryEntries,
  updateLibraryEntry,
} from "../services/libraryService.js";
import { validateCreateEntry, validateUpdateEntry } from "../validation.js";

export function createLibraryRouter(db: AppDatabase): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json(listLibraryEntries(db));
  });

  router.post("/", (req, res, next) => {
    try {
      const input = validateCreateEntry(req.body);
      const entry = createLibraryEntry(db, input);
      res.status(201).json(entry);
    } catch (error) {
      next(error);
    }
  });

  router.patch("/:id", (req, res, next) => {
    try {
      const changes = validateUpdateEntry(req.body);
      const entry = updateLibraryEntry(db, req.params.id, changes);
      res.json(entry);
    } catch (error) {
      next(error);
    }
  });

  router.delete("/:id", (req, res, next) => {
    try {
      deleteLibraryEntry(db, req.params.id);
      res.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  return router;
}
