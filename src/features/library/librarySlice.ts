import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import { apiRequest, errorMessage } from "../../api/client";
import type { LibraryEntry, ReadingStatus } from "../books/types";

interface LibraryState {
  entries: LibraryEntry[];
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}
const initialState: LibraryState = { entries: [], status: "idle", error: null };

export const loadLibrary = createAsyncThunk<
  LibraryEntry[],
  void,
  { rejectValue: string }
>("library/load", async (_, { rejectWithValue }) => {
  try {
    return await apiRequest<LibraryEntry[]>("/library");
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Не удалось открыть библиотеку."),
    );
  }
});

export const addBookToLibrary = createAsyncThunk<
  LibraryEntry,
  { bookId: string; status: ReadingStatus },
  { rejectValue: string }
>("library/add", async ({ bookId, status }, { rejectWithValue }) => {
  try {
    return await apiRequest<LibraryEntry>("/library", {
      method: "POST",
      body: JSON.stringify({ bookId, status }),
    });
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Не удалось добавить книгу."),
    );
  }
});

export const changeLibraryEntry = createAsyncThunk<
  LibraryEntry,
  { entryId: string; status?: ReadingStatus; rating?: number | null },
  { rejectValue: string }
>("library/update", async ({ entryId, ...changes }, { rejectWithValue }) => {
  try {
    return await apiRequest<LibraryEntry>(`/library/${entryId}`, {
      method: "PATCH",
      body: JSON.stringify(changes),
    });
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Не удалось сохранить изменения."),
    );
  }
});

export const removeBookFromLibrary = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>("library/remove", async (entryId, { rejectWithValue }) => {
  try {
    await apiRequest<undefined>(`/library/${entryId}`, { method: "DELETE" });
    return entryId;
  } catch (error) {
    return rejectWithValue(
      errorMessage(error, "Не удалось удалить книгу."),
    );
  }
});

const librarySlice = createSlice({
  name: "library",
  initialState,
  reducers: {
    clearLibraryError(state) {
      state.error = null;
    },
    replaceLibrary(state, action: PayloadAction<LibraryEntry[]>) {
      state.entries = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadLibrary.pending, (state) => {
        state.status = "loading";
      })
      .addCase(loadLibrary.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.entries = action.payload;
      })
      .addCase(loadLibrary.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload ?? "Не удалось открыть библиотеку.";
      })
      .addCase(addBookToLibrary.fulfilled, (state, action) => {
        state.entries.push(action.payload);
        state.error = null;
      })
      .addCase(addBookToLibrary.rejected, (state, action) => {
        state.error = action.payload ?? "Не удалось добавить книгу.";
      })
      .addCase(changeLibraryEntry.fulfilled, (state, action) => {
        state.entries = state.entries.map((entry) =>
          entry.id === action.payload.id ? action.payload : entry,
        );
        state.error = null;
      })
      .addCase(changeLibraryEntry.rejected, (state, action) => {
        state.error = action.payload ?? "Не удалось сохранить изменения.";
      })
      .addCase(removeBookFromLibrary.fulfilled, (state, action) => {
        state.entries = state.entries.filter(
          (entry) => entry.id !== action.payload,
        );
        state.error = null;
      })
      .addCase(removeBookFromLibrary.rejected, (state, action) => {
        state.error = action.payload ?? "Не удалось удалить книгу.";
      });
  },
});

export const { clearLibraryError, replaceLibrary } = librarySlice.actions;
export default librarySlice.reducer;
