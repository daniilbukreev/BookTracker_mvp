import type { CSSProperties } from "react";
import type { LibraryEntry } from "../features/books/types";

export function LibraryOverview({ entries }: { entries: LibraryEntry[] }) {
  const counts = {
    all: entries.length,
    want: entries.filter((entry) => entry.status === "want").length,
    reading: entries.filter((entry) => entry.status === "reading").length,
    done: entries.filter((entry) => entry.status === "done").length,
  };

  const completedPercent = entries.length
    ? Math.round((counts.done / entries.length) * 100)
    : 0;

  return (
    <div className="library-overview">
      <div className="overview-main">
        <span className="section-kicker">ВАША КОЛЛЕКЦИЯ</span>
        <div className="overview-number">
          {counts.all}
          <small> книг</small>
        </div>
        <p>Каждая прочитанная страница — часть вашей истории.</p>
      </div>

      <div className="overview-progress">
        <div
          className="progress-ring"
          style={{ "--progress": `${completedPercent}%` } as CSSProperties}
        >
          <span>
            {completedPercent}
            <small>%</small>
          </span>
        </div>
        <div>
          <strong>
            {counts.done} из {counts.all}
          </strong>
          <span>книг прочитано</span>
        </div>
      </div>

      <div className="overview-stats">
        <div>
          <span className="stat-dot dot-reading" /> <strong>{counts.reading}</strong>
          <small>Читаю</small>
        </div>
        <div>
          <span className="stat-dot dot-want" /> <strong>{counts.want}</strong>
          <small>В планах</small>
        </div>
        <div>
          <span className="stat-dot dot-done" /> <strong>{counts.done}</strong>
          <small>Прочитано</small>
        </div>
      </div>
    </div>
  );
}
