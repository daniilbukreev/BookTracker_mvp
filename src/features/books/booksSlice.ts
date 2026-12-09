import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { apiRequest, errorMessage } from "../../api/client";
import type { Book } from "./types";

interface BooksState {
  items: Book[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}
const initialState: BooksState = { items: [], status: "idle", error: null };

export const fetchBooks = createAsyncThunk<
  Book[],
  void,
  { rejectValue: string }
>("books/fetchBooks", async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<Book[]>("/books");
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Не удалось загрузить каталог. Попробуйте ещё раз."),
    );
  }
});

const booksSlice = createSlice({
  name: "books",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ?? "Не удалось загрузить каталог. Попробуйте ещё раз.";
      });
  },
});

export default booksSlice.reducer;
