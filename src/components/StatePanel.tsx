import type { ReactNode } from "react";

export function StatePanel({
  variant,
  message,
  title,
  children,
}: {
  variant: "loading" | "error" | "empty";
  message?: string;
  title?: string;
  children?: ReactNode;
}) {
  const role = variant === "error" ? "alert" : "status";
  const className =
    variant === "loading"
      ? "state-panel"
      : variant === "error"
        ? "state-panel error-panel"
        : "state-panel empty-panel";

  if (variant === "empty") {
    return (
      <div className={className}>
        {children ?? (
          <>
            {title && <h3>{title}</h3>}
            {message && <p>{message}</p>}
          </>
        )}
      </div>
    );
  }

  return (
    <div className={className} role={role}>
      {children ?? message}
    </div>
  );
}
