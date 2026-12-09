import type { ReadingStatus } from "../features/books/types";
import type { LibraryCounts } from "../features/library/selectors";

export type StatusFilter = "all" | ReadingStatus;
export type LibrarySort = "updated" | "title" | "rating";

const tabs: { value: StatusFilter; label: string; key: keyof LibraryCounts }[] = [
  { value: "all", label: "Все", key: "all" },
  { value: "reading", label: "Читаю", key: "reading" },
  { value: "want", label: "В планах", key: "want" },
  { value: "done", label: "Прочитано", key: "done" },
];

export function LibraryControls({
  counts,
  statusFilter,
  query,
  sort,
  onStatusFilterChange,
  onQueryChange,
  onSortChange,
}: {
  counts: LibraryCounts;
  statusFilter: StatusFilter;
  query: string;
  sort: LibrarySort;
  onStatusFilterChange: (value: StatusFilter) => void;
  onQueryChange: (value: string) => void;
  onSortChange: (value: LibrarySort) => void;
}) {
  return (
    <div className="library-controls">
      <div className="status-tabs" role="group" aria-label="Фильтр по статусу">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            className={statusFilter === tab.value ? "active" : ""}
            onClick={() => onStatusFilterChange(tab.value)}
            type="button"
          >
            {tab.label} <span>{counts[tab.key]}</span>
          </button>
        ))}
      </div>

      <div className="library-search">
        <label>
          <span className="visually-hidden">Поиск в моей библиотеке</span>
          <span aria-hidden="true">⌕</span>
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Найти в библиотеке"
          />
        </label>
        <select
          aria-label="Сортировка библиотеки"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as LibrarySort)}
        >
          <option value="updated">Недавно изменённые</option>
          <option value="title">По названию</option>
          <option value="rating">По оценке</option>
        </select>
      </div>
    </div>
  );
}
