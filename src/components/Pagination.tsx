export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;

  return (
    <div className="pagination" aria-label="Страницы каталога">
      <button
        type="button"
        className="button button-small"
        disabled={currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
      >
        Назад
      </button>

      <span>
        Страница {currentPage} из {totalPages}
      </span>

      <button
        type="button"
        className="button button-small"
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
      >
        Далее
      </button>
    </div>
  );
}
