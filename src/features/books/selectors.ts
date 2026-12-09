import type { RootState } from "../../app/store";

export const selectBooks = (state: RootState) => state.books.items;
export const selectBooksStatus = (state: RootState) => state.books.status;
export const selectBooksError = (state: RootState) => state.books.error;

export const selectBookById = (state: RootState, bookId: string | undefined) =>
  state.books.items.find((book) => book.id === bookId);
