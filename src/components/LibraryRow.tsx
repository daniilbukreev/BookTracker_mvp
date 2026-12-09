import { Link } from "react-router-dom";
import type { Book, LibraryEntry, ReadingStatus } from "../features/books/types";
import { BookCover } from "./BookCover";
import { StatusBadge } from "./StatusBadge";

export function LibraryRow({
  entry,
  book,
  onStatusChange,
  onRemove,
}: {
  entry: LibraryEntry;
  book: Book;
  onStatusChange: (status: ReadingStatus) => void;
  onRemove: () => void;
}) {
  return (
    <article className="library-row">
      <Link to={`/books/${book.id}`}>
        <BookCover book={book} compact />
      </Link>

      <div className="library-book-info">
        <span className="book-genre">
          {book.genre} · {book.year}
        </span>
        <h3>
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p>{book.author}</p>
      </div>

      <div className="library-row-status">
        <StatusBadge status={entry.status} />
        <span className="personal-rating">
          {entry.rating ? `★ ${entry.rating}.0` : "Без оценки"}
        </span>
      </div>

      <div className="library-row-actions">
        <label className="visually-hidden" htmlFor={`status-${entry.id}`}>
          Статус книги «{book.title}»
        </label>
        <select
          id={`status-${entry.id}`}
          value={entry.status}
          onChange={(event) =>
            onStatusChange(event.target.value as ReadingStatus)
          }
        >
          <option value="want">Хочу прочитать</option>
          <option value="reading">Читаю</option>
          <option value="done">Прочитано</option>
        </select>

        <button
          className="icon-button"
          type="button"
          aria-label={`Удалить «${book.title}» из библиотеки`}
          onClick={onRemove}
        >
          ×
        </button>
      </div>
    </article>
  );
}
