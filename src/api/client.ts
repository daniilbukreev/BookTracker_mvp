const baseFromEnv = (import.meta.env.VITE_API_URL as string | undefined)
  ?.trim()
  .replace(/\/+$/, "");

// В dev-режиме без VITE_API_URL запросы уходят на относительный /api,
// который vite проксирует на локальный сервер (см. vite.config.ts).
const API_BASE = baseFromEnv ? `${baseFromEnv}/api` : "/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...init,
    });
  } catch {
    throw new ApiError(
      "Сервер недоступен. Убедитесь, что API запущен, и попробуйте ещё раз.",
      0,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const data: unknown = await response.json().catch(() => null);
  const serverMessage =
    data && typeof data === "object" && "error" in data
      ? String((data as { error: unknown }).error)
      : null;

  if (!response.ok) {
    throw new ApiError(
      serverMessage ?? `Запрос завершился с ошибкой (${response.status}).`,
      response.status,
    );
  }

  return data as T;
}

export function errorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}
