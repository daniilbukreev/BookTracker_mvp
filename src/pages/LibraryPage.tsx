import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "../app/hooks";
import { LibraryControls, type LibrarySort, type StatusFilter } from "../components/LibraryControls";
import { LibraryOverview } from "../components/LibraryOverview";
import { LibraryRow } from "../components/LibraryRow";
import { PageHeading } from "../components/PageHeading";
import { StatePanel } from "../components/StatePanel";
import type { Book } from "../features/books/types";
import {
  changeLibraryEntry,
  removeBookFromLibrary,
} from "../features/library/librarySlice";
import {
  selectLibraryCounts,
  selectLibraryEntries,
  selectLibraryError,
  selectLibraryStatus,
} from "../features/library/selectors";
import { selectBooks } from "../features/books/selectors";

export function LibraryPage() {
  const dispatch = useAppDispatch();
  const books = useAppSelector(selectBooks);
  const entries = useAppSelector(selectLibraryEntries);
  const counts = useAppSelector(selectLibraryCounts);
  const libraryStatus = useAppSelector(selectLibraryStatus);
  const libraryError = useAppSelector(selectLibraryError);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<LibrarySort>("updated");

  const rows = useMemo(() => {
    const withBooks: { entry: (typeof entries)[number]; book: Book }[] =
      entries.flatMap((entry) => {
        const book = books.find((candidate) => candidate.id === entry.bookId);
        return book ? [{ entry, book }] : [];
      });

    return withBooks
      .filter(
        ({ entry, book }) =>
          (statusFilter === "all" || entry.status === statusFilter) &&
          `${book.title} ${book.author}`
            .toLocaleLowerCase("ru")
            .includes(query.trim().toLocaleLowerCase("ru")),
      )
      .sort((a, b) =>
        sort === "title"
          ? a.book.title.localeCompare(b.book.title, "ru")
          : sort === "rating"
            ? (b.entry.rating ?? 0) - (a.entry.rating ?? 0)
            : b.entry.updatedAt.localeCompare(a.entry.updatedAt),
      );
  }, [entries, books, statusFilter, query, sort]);

  return (
    <section className="page-section">
      <div className="container">
        <PageHeading
          className="library-heading"
          eyebrow="ВАШЕ ЛИЧНОЕ ПРОСТРАНСТВО"
          title={
            <>
              Мой книжный <em>мир.</em>
            </>
          }
          lead="Все истории, которые вы уже прочитали, читаете сейчас или только собираетесь открыть."
          asideNumber="02"
          asideLabel={"ЛИЧНАЯ\nКОЛЛЕКЦИЯ"}
        />

        <LibraryOverview entries={entries} />

        <div className="results-toolbar library-toolbar">
          <div>
            <span className="section-kicker">МОИ КНИГИ</span>
            <h2 className="section-title">
              Моя <em>полка</em>
            </h2>
          </div>
          <Link className="button button-small" to="/">
            Найти книгу <span aria-hidden="true">↗</span>
          </Link>
        </div>

        <LibraryControls
          counts={counts}
          statusFilter={statusFilter}
          query={query}
          sort={sort}
          onStatusFilterChange={setStatusFilter}
          onQueryChange={setQuery}
          onSortChange={setSort}
        />

        {/* Ошибка CRUD-операции: не скрываем список книг */}
        {libraryError && libraryStatus !== "failed" && (
          <StatePanel variant="error" message={libraryError} />
        )}

        {libraryStatus === "loading" ? (
          <StatePanel variant="loading" message="Открываем вашу библиотеку…" />
        ) : libraryStatus === "failed" ? (
          <StatePanel variant="error" message={libraryError ?? undefined} />
        ) : rows.length > 0 ? (
          <div className="library-list">
            {rows.map(({ entry, book }) => (
              <LibraryRow
                key={entry.id}
                entry={entry}
                book={book}
                onStatusChange={(status) =>
                  dispatch(changeLibraryEntry({ entryId: entry.id, status }))
                }
                onRemove={() => dispatch(removeBookFromLibrary(entry.id))}
              />
            ))}
          </div>
        ) : (
          <StatePanel variant="empty">
            <span className="empty-mark">✧</span>
            <h3>
              {entries.length === 0
                ? "Ваша полка пока пуста"
                : "По этому запросу книг нет"}
            </h3>
            <p>
              {entries.length === 0
                ? "Найдите первую книгу и добавьте её в свою библиотеку."
                : "Измените фильтр или поисковый запрос."}
            </p>
            <Link className="button button-small" to="/">
              Перейти к поиску
            </Link>
          </StatePanel>
        )}
      </div>
    </section>
  );
}
