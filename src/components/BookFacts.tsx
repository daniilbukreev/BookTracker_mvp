import type { Book } from "../features/books/types";

export function BookFacts({ book }: { book: Book }) {
  return (
    <>
      <div className="detail-facts">
        <span>
          ★ {book.catalogRating.toFixed(1)} <small>рейтинг каталога</small>
        </span>
        <span>
          {book.year} <small>год издания</small>
        </span>
        <span>
          {book.pages} <small>страниц</small>
        </span>
      </div>

      <p className="detail-description">{book.description}</p>

      <div className="detail-meta">
        <div>
          <span>Жанр</span>
          <strong>{book.genre}</strong>
        </div>
        <div>
          <span>ISBN</span>
          <strong>{book.isbn}</strong>
        </div>
      </div>
    </>
  );
}
