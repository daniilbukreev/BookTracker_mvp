import { describe, expect, it } from "vitest";
import type { RootState } from "../../app/store";
import type { LibraryEntry } from "../books/types";
import { selectEntryByBookId, selectLibraryCounts } from "./selectors";

const entry = (
  id: string,
  status: LibraryEntry["status"],
): LibraryEntry => ({
  id,
  bookId: `book-${id}`,
  status,
  rating: null,
  updatedAt: "2026-01-01T00:00:00.000Z",
});

const makeState = (entries: LibraryEntry[]): RootState => ({
  books: { items: [], status: "idle", error: null },
  library: { entries, status: "idle", error: null },
});

describe("library selectors", () => {
  const entries = [entry("1", "want"), entry("2", "reading"), entry("3", "done")];

  it("counts entries by reading status", () => {
    expect(selectLibraryCounts(makeState(entries))).toEqual({
      all: 3,
      want: 1,
      reading: 1,
      done: 1,
    });
  });

  it("returns zeros for an empty library", () => {
    expect(selectLibraryCounts(makeState([]))).toEqual({
      all: 0,
      want: 0,
      reading: 0,
      done: 0,
    });
  });

  it("finds an entry by book id", () => {
    expect(selectEntryByBookId(makeState(entries), "book-2")).toEqual(
      entries[1],
    );
    expect(selectEntryByBookId(makeState(entries), "missing")).toBeUndefined();
  });

  it("memoizes the counts result", () => {
    const state = makeState(entries);
    expect(selectLibraryCounts(state)).toBe(selectLibraryCounts(state));
  });
});
