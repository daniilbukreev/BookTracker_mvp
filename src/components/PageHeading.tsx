import type { ReactNode } from "react";

export function PageHeading({
  eyebrow,
  title,
  lead,
  asideNumber,
  asideLabel,
  className = "",
}: {
  eyebrow: string;
  title: ReactNode;
  lead: string;
  asideNumber: string;
  asideLabel: string;
  className?: string;
}) {
  return (
    <div className={`page-heading ${className}`.trim()}>
      <div>
        <div className="eyebrow">
          <span className="eyebrow-dot" /> {eyebrow}
        </div>
        <h1>{title}</h1>
        <p className="page-lead">{lead}</p>
      </div>
      <div className="heading-aside">
        <span className="aside-number">{asideNumber}</span>
        <span>
          {asideLabel.split("\n").map((line) => (
            <span key={line}>
              {line}
              <br />
            </span>
          ))}
        </span>
      </div>
    </div>
  );
}
