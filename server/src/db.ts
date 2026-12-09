import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { seedBooks } from "./seedData.js";
import type { Book, LibraryEntry } from "./types.js";

export type AppDatabase = Database.Database;

export function createDatabase(databasePath: string): AppDatabase {
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true });
  }

  const db = new Database(databasePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS books (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      author TEXT NOT NULL,
      description TEXT NOT NULL,
      year INTEGER NOT NULL,
      genre TEXT NOT NULL,
      pages INTEGER NOT NULL,
      isbn TEXT NOT NULL,
      cover TEXT NOT NULL,
      cover_label TEXT NOT NULL,
      catalog_rating REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS library_entries (
      id TEXT PRIMARY KEY,
      book_id TEXT NOT NULL REFERENCES books(id) ON DELETE CASCADE,
      status TEXT NOT NULL CHECK (status IN ('want', 'reading', 'done')),
      rating INTEGER CHECK (rating IS NULL OR (rating BETWEEN 1 AND 5)),
      updated_at TEXT NOT NULL,
      UNIQUE (book_id)
    );
  `);

  seedCatalog(db);
  return db;
}

function seedCatalog(db: AppDatabase): void {
  const count = db
    .prepare("SELECT COUNT(*) AS count FROM books")
    .get() as { count: number };

  if (count.count > 0) return;

  const insert = db.prepare(`
    INSERT INTO books (
      id, title, author, description, year, genre, pages, isbn,
      cover, cover_label, catalog_rating
    ) VALUES (
      @id, @title, @author, @description, @year, @genre, @pages, @isbn,
      @cover, @coverLabel, @catalogRating
    )
  `);

  const insertAll = db.transaction((books: Book[]) => {
    for (const book of books) insert.run(book);
  });

  insertAll(seedBooks);
}

export function resetLibrary(db: AppDatabase): void {
  db.prepare("DELETE FROM library_entries").run();
}

export function bookExists(db: AppDatabase, bookId: string): boolean {
  const row = db
    .prepare("SELECT 1 FROM books WHERE id = ?")
    .get(bookId);
  return row !== undefined;
}

export function mapLibraryEntry(row: {
  id: string;
  book_id: string;
  status: string;
  rating: number | null;
  updated_at: string;
}): LibraryEntry {
  return {
    id: row.id,
    bookId: row.book_id,
    status: row.status as LibraryEntry["status"],
    rating: row.rating,
    updatedAt: row.updated_at,
  };
}
