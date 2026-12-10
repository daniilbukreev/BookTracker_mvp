import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app.js";
import { createDatabase, resetLibrary, type AppDatabase } from "../src/db.js";
import type { Book, LibraryEntry } from "../src/types.js";

let db: AppDatabase;
let server: Server;
let baseUrl: string;

beforeAll(async () => {
  db = createDatabase(":memory:");
  const app = createApp(db, {
    port: 0,
    corsOrigin: "*",
    databasePath: ":memory:",
  });

  await new Promise<void>((resolve) => {
    server = app.listen(0, () => resolve());
  });

  const { port } = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  db.close();
});

beforeEach(() => {
  resetLibrary(db);
});

async function api<T>(
  path: string,
  options?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}/api${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const text = await response.text();
  const body = (text ? JSON.parse(text) : null) as T;
  return { status: response.status, body };
}

describe("GET /api/books", () => {
  it("returns service info at the root", async () => {
    const response = await fetch(baseUrl + "/");
    expect(response.status).toBe(200);
    const body = (await response.json()) as { name: string; status: string };
    expect(body.name).toBe("BookTracker API");
    expect(body.status).toBe("ok");
  });

  it("returns the seeded catalog", async () => {
    const { status, body } = await api<Book[]>("/books");
    expect(status).toBe(200);
    expect(body.length).toBeGreaterThanOrEqual(12);
    expect(body[0]).toHaveProperty("title");
    expect(body[0]).toHaveProperty("catalogRating");
  });

  it("returns a single book by id", async () => {
    const { status, body } = await api<Book>("/books/blue-hour");
    expect(status).toBe(200);
    expect(body.title).toBe("Синяя пора");
  });

  it("returns 404 for an unknown book", async () => {
    const { status, body } = await api<{ error: string }>("/books/unknown");
    expect(status).toBe(404);
    expect(body.error).toMatch(/не найдена/);
  });
});

describe("library CRUD", () => {
  it("runs a full create → read → update → delete cycle", async () => {
    const created = await api<LibraryEntry>("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "garden-words", status: "want" }),
    });
    expect(created.status).toBe(201);
    expect(created.body.bookId).toBe("garden-words");
    expect(created.body.rating).toBeNull();

    const listed = await api<LibraryEntry[]>("/library");
    expect(listed.body).toHaveLength(1);
    expect(listed.body[0].id).toBe(created.body.id);

    const updated = await api<LibraryEntry>(`/library/${created.body.id}`, {
      method: "PATCH",
      body: JSON.stringify({ status: "done", rating: 5 }),
    });
    expect(updated.status).toBe(200);
    expect(updated.body.status).toBe("done");
    expect(updated.body.rating).toBe(5);

    const removed = await api(`/library/${created.body.id}`, {
      method: "DELETE",
    });
    expect(removed.status).toBe(204);

    const afterDelete = await api<LibraryEntry[]>("/library");
    expect(afterDelete.body).toHaveLength(0);
  });

  it("rejects a duplicate book in the library", async () => {
    await api("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "quiet-city", status: "reading" }),
    });
    const duplicate = await api<{ error: string }>("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "quiet-city", status: "want" }),
    });
    expect(duplicate.status).toBe(409);
    expect(duplicate.body.error).toMatch(/уже есть/);
  });
});

describe("validation", () => {
  it("rejects an invalid status on create", async () => {
    const { status, body } = await api<{ error: string }>("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "blue-hour", status: "maybe" }),
    });
    expect(status).toBe(400);
    expect(body.error).toMatch(/status/);
  });

  it("rejects an out-of-range rating on update", async () => {
    const created = await api<LibraryEntry>("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "night-train", status: "want" }),
    });
    const { status, body } = await api<{ error: string }>(
      `/library/${created.body.id}`,
      {
        method: "PATCH",
        body: JSON.stringify({ rating: 9 }),
      },
    );
    expect(status).toBe(400);
    expect(body.error).toMatch(/rating/);
  });

  it("rejects an update without any field", async () => {
    const created = await api<LibraryEntry>("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "map-stars", status: "want" }),
    });
    const { status } = await api(`/library/${created.body.id}`, {
      method: "PATCH",
      body: JSON.stringify({}),
    });
    expect(status).toBe(400);
  });
});

describe("missing resources", () => {
  it("returns 404 when creating an entry for an unknown book", async () => {
    const { status } = await api("/library", {
      method: "POST",
      body: JSON.stringify({ bookId: "no-such-book", status: "want" }),
    });
    expect(status).toBe(404);
  });

  it("returns 404 when updating a missing entry", async () => {
    const { status } = await api("/library/missing-id", {
      method: "PATCH",
      body: JSON.stringify({ status: "done" }),
    });
    expect(status).toBe(404);
  });

  it("returns 404 when deleting a missing entry", async () => {
    const { status } = await api("/library/missing-id", {
      method: "DELETE",
    });
    expect(status).toBe(404);
  });

  it("returns 404 for an unknown route", async () => {
    const { status } = await api("/unknown");
    expect(status).toBe(404);
  });
});
