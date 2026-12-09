import { randomUUID } from "node:crypto";
import type { AppDatabase } from "../db.js";
import { bookExists, mapLibraryEntry } from "../db.js";
import type {
  Book,
  BookRow,
  LibraryEntry,
  LibraryEntryRow,
} from "../types.js";
import type { CreateEntryInput, UpdateEntryInput } from "../validation.js";
import { ValidationError } from "../validation.js";

export class NotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

function mapBook(row: BookRow): Book {
  return {
    id: row.id,
    title: row.title,
    author: row.author,
    description: row.description,
    year: row.year,
    genre: row.genre,
    pages: row.pages,
    isbn: row.isbn,
    cover: row.cover as Book["cover"],
    coverLabel: row.cover_label,
    catalogRating: row.catalog_rating,
  };
}

export function listBooks(db: AppDatabase): Book[] {
  const rows = db
    .prepare("SELECT * FROM books ORDER BY catalog_rating DESC, title")
    .all() as BookRow[];
  return rows.map(mapBook);
}

export function getBook(db: AppDatabase, id: string): Book {
  const row = db.prepare("SELECT * FROM books WHERE id = ?").get(id) as
    | BookRow
    | undefined;
  if (!row) throw new NotFoundError("Книга не найдена.");
  return mapBook(row);
}

export function listLibraryEntries(db: AppDatabase): LibraryEntry[] {
  const rows = db
    .prepare("SELECT * FROM library_entries ORDER BY updated_at DESC")
    .all() as LibraryEntryRow[];
  return rows.map(mapLibraryEntry);
}

export function createLibraryEntry(
  db: AppDatabase,
  input: CreateEntryInput,
): LibraryEntry {
  if (!bookExists(db, input.bookId)) {
    throw new NotFoundError("Книга с таким id не найдена в каталоге.");
  }

  const existing = db
    .prepare("SELECT id FROM library_entries WHERE book_id = ?")
    .get(input.bookId);

  if (existing) {
    throw new ValidationError(
      "Эта книга уже есть в вашей библиотеке.",
      409,
    );
  }

  const entry: LibraryEntry = {
    id: randomUUID(),
    bookId: input.bookId,
    status: input.status,
    rating: input.rating,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `INSERT INTO library_entries (id, book_id, status, rating, updated_at)
     VALUES (@id, @bookId, @status, @rating, @updatedAt)`,
  ).run(entry);

  return entry;
}

export function updateLibraryEntry(
  db: AppDatabase,
  id: string,
  changes: UpdateEntryInput,
): LibraryEntry {
  const row = db
    .prepare("SELECT * FROM library_entries WHERE id = ?")
    .get(id) as LibraryEntryRow | undefined;

  if (!row) throw new NotFoundError("Запись в библиотеке не найдена.");

  const current = mapLibraryEntry(row);
  const updated: LibraryEntry = {
    ...current,
    status: changes.status ?? current.status,
    rating:
      changes.rating === undefined ? current.rating : changes.rating,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(
    `UPDATE library_entries
     SET status = @status, rating = @rating, updated_at = @updatedAt
     WHERE id = @id`,
  ).run(updated);

  return updated;
}

export function deleteLibraryEntry(db: AppDatabase, id: string): void {
  const result = db
    .prepare("DELETE FROM library_entries WHERE id = ?")
    .run(id);

  if (result.changes === 0) {
    throw new NotFoundError("Запись в библиотеке не найдена.");
  }
}
