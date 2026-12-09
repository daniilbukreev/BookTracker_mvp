import { useMemo, useState, type FormEvent } from "react";
import { useAppSelector } from "../app/hooks";
import { BookCard } from "../components/BookCard";
import { PageHeading } from "../components/PageHeading";
import { Pagination } from "../components/Pagination";
import { SearchPanel } from "../components/SearchPanel";
import { StatePanel } from "../components/StatePanel";
import { filterBooks, validateYearRange } from "../utils/bookFilters";
import type { BookFilters } from "../features/books/types";
import {
  selectBooks,
  selectBooksError,
  selectBooksStatus,
} from "../features/books/selectors";
import { selectLibraryEntries } from "../features/library/selectors";

const BOOKS_PER_PAGE = 3;

const initialFilters: BookFilters = {
  query: "",
  genre: "all",
  yearFrom: "",
  yearTo: "",
  minRating: "",
  status: "all",
  sort: "relevance",
};

export function SearchPage() {
  const books = useAppSelector(selectBooks);
  const status = useAppSelector(selectBooksStatus);
  const error = useAppSelector(selectBooksError);
  const entries = useAppSelector(selectLibraryEntries);

  const [filters, setFilters] = useState<BookFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<BookFilters>(initialFilters);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const results = useMemo(
    () => filterBooks(books, entries, appliedFilters),
    [books, entries, appliedFilters],
  );

  const genres = useMemo(
    () =>
      [...new Set(books.map((book) => book.genre))].sort((a, b) =>
        a.localeCompare(b, "ru"),
      ),
    [books],
  );

  const totalPages = Math.ceil(results.length / BOOKS_PER_PAGE);

  const paginatedResults = useMemo(() => {
    const startIndex = (currentPage - 1) * BOOKS_PER_PAGE;
    return results.slice(startIndex, startIndex + BOOKS_PER_PAGE);
  }, [results, currentPage]);

  const update = <K extends keyof BookFilters>(
    key: K,
    value: BookFilters[K],
  ) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const reset = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
    setFormError(null);
    setCurrentPage(1);
  };

  function submitFilters(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validation = validateYearRange(filters.yearFrom, filters.yearTo);
    setFormError(validation);

    if (validation) return;

    setAppliedFilters({ ...filters });
    setCurrentPage(1);
  }

  return (
    <section className="page-section">
      <div className="container">
        <PageHeading
          className="search-heading"
          eyebrow="ВАША БИБЛИОТЕКА НАЧИНАЕТСЯ ЗДЕСЬ"
          title={
            <>
              Найдите свою <em>следующую</em> книгу.
            </>
          }
          lead="Ищите по названию, автору, ISBN и содержанию книги. Сохраняйте интересное и собирайте личную коллекцию."
          asideNumber="01"
          asideLabel={"КАТАЛОГ\nКНИГ"}
        />

        <SearchPanel
          filters={filters}
          genres={genres}
          formError={formError}
          showAdvanced={showAdvanced}
          onChange={update}
          onSubmit={submitFilters}
          onToggleAdvanced={() => setShowAdvanced((value) => !value)}
          onReset={reset}
        />

        <div className="results-toolbar">
          <div>
            <span className="section-kicker">КАТАЛОГ</span>
            <h2 className="section-title">
              Книги для <em>вас</em>
            </h2>
          </div>
          <span className="results-count">
            {results.length} {pluralBooks(results.length)}
          </span>
        </div>

        {status === "loading" && (
          <StatePanel variant="loading" message="Загружаем каталог…" />
        )}

        {status === "failed" && (
          <StatePanel variant="error" message={error ?? undefined} />
        )}

        {status === "succeeded" && results.length > 0 && (
          <>
            <div className="book-grid">
              {paginatedResults.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  entry={entries.find((entry) => entry.bookId === book.id)}
                />
              ))}
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}

        {status === "succeeded" && results.length === 0 && (
          <StatePanel variant="empty">
            <span className="empty-mark">⌕</span>
            <h3>Ничего не нашлось</h3>
            <p>Попробуйте изменить запрос или ослабить фильтры.</p>
            <button
              className="button button-small"
              type="button"
              onClick={reset}
            >
              Сбросить поиск
            </button>
          </StatePanel>
        )}

        <div className="catalog-note">
          <span>✦</span>
          <p>
            Каталог — отправная точка. Ваша личная библиотека будет расти вместе
            с вами.
          </p>
        </div>
      </div>
    </section>
  );
}

function pluralBooks(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;

  if (mod10 === 1 && mod100 !== 11) return "книга";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "книги";

  return "книг";
}
