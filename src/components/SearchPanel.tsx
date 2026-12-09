import type { FormEvent } from "react";
import type { BookFilters } from "../features/books/types";

export function SearchPanel({
  filters,
  genres,
  formError,
  showAdvanced,
  onChange,
  onSubmit,
  onToggleAdvanced,
  onReset,
}: {
  filters: BookFilters;
  genres: string[];
  formError: string | null;
  showAdvanced: boolean;
  onChange: <K extends keyof BookFilters>(key: K, value: BookFilters[K]) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onToggleAdvanced: () => void;
  onReset: () => void;
}) {
  return (
    <>
      <form className="search-panel" onSubmit={onSubmit}>
        <label className="search-input-wrap">
          <span className="visually-hidden">
            Поиск по названию, автору или ISBN
          </span>
          <span className="search-symbol" aria-hidden="true">
            ⌕
          </span>
          <input
            value={filters.query}
            onChange={(event) => onChange("query", event.target.value)}
            placeholder="Название, автор или ISBN..."
          />
        </label>

        <button className="button" type="submit">
          Найти книги <span aria-hidden="true">→</span>
        </button>

        <button
          className="filter-toggle"
          type="button"
          aria-expanded={showAdvanced}
          onClick={onToggleAdvanced}
        >
          {showAdvanced ? "Скрыть фильтры" : "Фильтры"}
          <span aria-hidden="true">⌄</span>
        </button>

        {showAdvanced && (
          <div className="advanced-filters">
            <label>
              Жанр
              <select
                value={filters.genre}
                onChange={(event) => onChange("genre", event.target.value)}
              >
                <option value="all">Все жанры</option>
                {genres.map((genre) => (
                  <option key={genre} value={genre}>
                    {genre}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Год от
              <input
                inputMode="numeric"
                type="number"
                min="0"
                max="2100"
                value={filters.yearFrom}
                onChange={(event) => onChange("yearFrom", event.target.value)}
                placeholder="Например, 2018"
              />
            </label>

            <label>
              Год до
              <input
                inputMode="numeric"
                type="number"
                min="0"
                max="2100"
                value={filters.yearTo}
                onChange={(event) => onChange("yearTo", event.target.value)}
                placeholder="Например, 2025"
              />
            </label>

            <label>
              Рейтинг от
              <select
                value={filters.minRating}
                onChange={(event) => onChange("minRating", event.target.value)}
              >
                <option value="">Любой</option>
                <option value="4">4.0+</option>
                <option value="4.5">4.5+</option>
                <option value="4.8">4.8+</option>
              </select>
            </label>

            <label>
              Статус в библиотеке
              <select
                value={filters.status}
                onChange={(event) =>
                  onChange(
                    "status",
                    event.target.value as BookFilters["status"],
                  )
                }
              >
                <option value="all">Любой статус</option>
                <option value="want">Хочу прочитать</option>
                <option value="reading">Читаю</option>
                <option value="done">Прочитано</option>
              </select>
            </label>

            <label>
              Сортировка
              <select
                value={filters.sort}
                onChange={(event) =>
                  onChange("sort", event.target.value as BookFilters["sort"])
                }
              >
                <option value="relevance">По умолчанию</option>
                <option value="title">По названию</option>
                <option value="year-desc">Сначала новые</option>
                <option value="rating-desc">По рейтингу</option>
              </select>
            </label>

            <div className="filter-actions">
              <button className="text-button" type="button" onClick={onReset}>
                Сбросить фильтры
              </button>
              <button className="button button-small" type="submit">
                Применить
              </button>
            </div>
          </div>
        )}
      </form>

      {formError && (
        <p className="form-error" role="alert">
          {formError}
        </p>
      )}
    </>
  );
}
