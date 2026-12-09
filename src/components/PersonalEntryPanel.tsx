import type { ReadingStatus } from "../features/books/types";
import { StatusBadge } from "./StatusBadge";

export function PersonalEntryPanel({
  savedStatus,
  status,
  rating,
  error,
  libraryError,
  success,
  onStatusChange,
  onRatingChange,
  onSave,
  onRemove,
}: {
  savedStatus: ReadingStatus | null;
  status: ReadingStatus;
  rating: string;
  error: string | null;
  libraryError: string | null;
  success: string | null;
  onStatusChange: (status: ReadingStatus) => void;
  onRatingChange: (rating: string) => void;
  onSave: () => void;
  onRemove: () => void;
}) {
  const isSaved = savedStatus !== null;

  return (
    <div className="personal-panel">
      <div className="personal-panel-heading">
        <div>
          <span className="section-kicker">ВАША КОЛЛЕКЦИЯ</span>
          <h2>Моя запись</h2>
        </div>
        {savedStatus && <StatusBadge status={savedStatus} />}
      </div>

      <label className="field-label">
        Статус чтения
        <select
          value={status}
          onChange={(event) =>
            onStatusChange(event.target.value as ReadingStatus)
          }
        >
          <option value="want">Хочу прочитать</option>
          <option value="reading">Читаю</option>
          <option value="done">Прочитано</option>
        </select>
      </label>

      <label className="field-label">
        Ваша оценка
        <select
          value={rating}
          onChange={(event) => onRatingChange(event.target.value)}
        >
          <option value="">Пока без оценки</option>
          <option value="1">1 — не понравилась</option>
          <option value="2">2</option>
          <option value="3">3</option>
          <option value="4">4</option>
          <option value="5">5 — отлично</option>
        </select>
      </label>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {libraryError && (
        <p className="form-error" role="alert">
          {libraryError}
        </p>
      )}

      {success && !error && !libraryError && (
        <p className="form-success" role="status">
          {success}
        </p>
      )}

      <div className="personal-actions">
        <button className="button" type="button" onClick={onSave}>
          {isSaved ? "Сохранить изменения" : "Добавить в библиотеку"}
          <span aria-hidden="true">→</span>
        </button>

        {isSaved && (
          <button
            className="text-button danger-button"
            type="button"
            onClick={onRemove}
          >
            Убрать из библиотеки
          </button>
        )}
      </div>
    </div>
  );
}
