export type ReadingStatus = "want" | "reading" | "done";
export type CoverTone =
  "blue" | "ochre" | "green" | "plum" | "sand" | "charcoal";

export interface Book {
  id: string;
  title: string;
  author: string;
  description: string;
  year: number;
  genre: string;
  pages: number;
  isbn: string;
  cover: CoverTone;
  coverLabel: string;
  catalogRating: number;
}

export interface LibraryEntry {
  id: string;
  bookId: string;
  status: ReadingStatus;
  rating: number | null;
  updatedAt: string;
}

export interface BookRow {
  id: string;
  title: string;
  author: string;
  description: string;
  year: number;
  genre: string;
  pages: number;
  isbn: string;
  cover: string;
  cover_label: string;
  catalog_rating: number;
}

export interface LibraryEntryRow {
  id: string;
  book_id: string;
  status: string;
  rating: number | null;
  updated_at: string;
}
