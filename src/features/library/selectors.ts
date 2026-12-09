import { createSelector } from "@reduxjs/toolkit";
import type { RootState } from "../../app/store";

export const selectLibraryEntries = (state: RootState) =>
  state.library.entries;
export const selectLibraryStatus = (state: RootState) => state.library.status;
export const selectLibraryError = (state: RootState) => state.library.error;

export const selectEntryByBookId = (
  state: RootState,
  bookId: string | undefined,
) => state.library.entries.find((entry) => entry.bookId === bookId);

export interface LibraryCounts {
  all: number;
  want: number;
  reading: number;
  done: number;
}

export const selectLibraryCounts = createSelector(
  selectLibraryEntries,
  (entries): LibraryCounts => ({
    all: entries.length,
    want: entries.filter((entry) => entry.status === "want").length,
    reading: entries.filter((entry) => entry.status === "reading").length,
    done: entries.filter((entry) => entry.status === "done").length,
  }),
);
