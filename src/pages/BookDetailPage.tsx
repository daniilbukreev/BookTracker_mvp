import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { BookCover } from "../components/BookCover";
import { BookFacts } from "../components/BookFacts";
import { PersonalEntryPanel } from "../components/PersonalEntryPanel";
import { StatePanel } from "../components/StatePanel";
import {
  addBookToLibrary,
  changeLibraryEntry,
  removeBookFromLibrary,
  clearLibraryError,
} from "../features/library/librarySlice";
import type { ReadingStatus } from "../features/books/types";
import { selectBooksStatus, selectBookById } from "../features/books/selectors";
import {
  selectEntryByBookId,
  selectLibraryError,
} from "../features/library/selectors";
import { validateRating } from "../utils/bookFilters";

export function BookDetailPage() {
  const { bookId } = useParams<{ bookId: string }>();
  const dispatch = useAppDispatch();

  const book = useAppSelector((state) => selectBookById(state, bookId));
  const entry = useAppSelector((state) => selectEntryByBookId(state, bookId));
  const booksStatus = useAppSelector(selectBooksStatus);
  const libraryError = useAppSelector(selectLibraryError);

  const [status, setStatus] = useState<ReadingStatus>(entry?.status ?? "want");
  const [rating, setRating] = useState(
    entry?.rating ? String(entry.rating) : "",
  );
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (entry) {
      setStatus(entry.status);
      setRating(entry.rating ? String(entry.rating) : "");
    }
  }, [entry]);

  if (!book && booksStatus === "loading") {
    return (
      <section className="container page-section">
        <StatePanel variant="loading" message="Загружаем книгу…" />
      </section>
    );
  }

  if (!book) {
    return (
      <section className="container page-section">
        <StatePanel variant="empty">
          <h2>Книга не найдена</h2>
          <p>Возможно, ссылка устарела или книга отсутствует в каталоге.</p>
          <Link className="button button-small" to="/">
            Вернуться к поиску
          </Link>
        </StatePanel>
      </section>
    );
  }

  const currentBookId = book.id;

  async function saveBook() {
    const parsedRating = rating === "" ? null : Number(rating);

    if (parsedRating !== null) {
      const validation = validateRating(parsedRating);

      if (validation) {
        setError(validation);
        setSuccess(null);
        return;
      }
    }

    setError(null);
    setSuccess(null);
    dispatch(clearLibraryError());

    if (entry) {
      const result = await dispatch(
        changeLibraryEntry({
          entryId: entry.id,
          status,
          rating: parsedRating,
        }),
      );

      if (changeLibraryEntry.fulfilled.match(result)) {
        setSuccess("Изменения сохранены.");
      }
      return;
    }

    const result = await dispatch(
      addBookToLibrary({
        bookId: currentBookId,
        status,
      }),
    );

    if (!addBookToLibrary.fulfilled.match(result)) return;

    if (parsedRating !== null) {
      const update = await dispatch(
        changeLibraryEntry({
          entryId: result.payload.id,
          rating: parsedRating,
        }),
      );

      if (!changeLibraryEntry.fulfilled.match(update)) return;
    }

    setSuccess("Книга добавлена в библиотеку.");
  }

  async function removeBook() {
    if (!entry) return;

    dispatch(clearLibraryError());
    setSuccess(null);

    const result = await dispatch(removeBookFromLibrary(entry.id));

    if (removeBookFromLibrary.fulfilled.match(result)) {
      setRating("");
      setStatus("want");
      setError(null);
      setSuccess("Книга убрана из библиотеки.");
    }
  }

  return (
    <section className="container page-section detail-section">
      <div className="breadcrumbs">
        <Link to="/">Поиск книг</Link>
        <span>/</span>
        <span>{book.title}</span>
      </div>

      <div className="detail-layout">
        <div className="detail-cover-wrap">
          <BookCover book={book} />
          <div className="cover-caption">ОБЛОЖКА КНИГИ</div>
        </div>

        <div className="detail-copy">
          <div className="eyebrow">
            <span className="eyebrow-dot" />
            {book.genre.toLocaleUpperCase("ru")}
          </div>

          <h1>{book.title}</h1>
          <p className="detail-author">{book.author}</p>

          <BookFacts book={book} />

          <PersonalEntryPanel
            savedStatus={entry?.status ?? null}
            status={status}
            rating={rating}
            error={error}
            libraryError={libraryError}
            success={success}
            onStatusChange={setStatus}
            onRatingChange={setRating}
            onSave={saveBook}
            onRemove={removeBook}
          />

          <Link className="back-link" to="/">
            ← Вернуться к каталогу
          </Link>
        </div>
      </div>
    </section>
  );
}
