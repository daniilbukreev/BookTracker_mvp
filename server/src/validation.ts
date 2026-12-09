import type { ReadingStatus } from "./types.js";

export class ValidationError extends Error {
  constructor(
    message: string,
    public readonly statusCode = 400,
  ) {
    super(message);
    this.name = "ValidationError";
  }
}

const statuses: ReadingStatus[] = ["want", "reading", "done"];

export function isReadingStatus(value: unknown): value is ReadingStatus {
  return typeof value === "string" && statuses.includes(value as ReadingStatus);
}

export function isValidRating(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= 5
  );
}

export interface CreateEntryInput {
  bookId: string;
  status: ReadingStatus;
  rating: number | null;
}

export interface UpdateEntryInput {
  status?: ReadingStatus;
  rating?: number | null;
}

export function validateCreateEntry(body: unknown): CreateEntryInput {
  if (!body || typeof body !== "object") {
    throw new ValidationError("Тело запроса должно быть JSON-объектом.");
  }

  const input = body as Record<string, unknown>;

  if (typeof input.bookId !== "string" || input.bookId.trim() === "") {
    throw new ValidationError("Поле bookId обязательно и должно быть строкой.");
  }

  if (!isReadingStatus(input.status)) {
    throw new ValidationError(
      "Поле status обязательно: want, reading или done.",
    );
  }

  const rating = input.rating ?? null;

  if (rating !== null && !isValidRating(rating)) {
    throw new ValidationError(
      "Поле rating должно быть целым числом от 1 до 5 или null.",
    );
  }

  return { bookId: input.bookId, status: input.status, rating };
}

export function validateUpdateEntry(body: unknown): UpdateEntryInput {
  if (!body || typeof body !== "object") {
    throw new ValidationError("Тело запроса должно быть JSON-объектом.");
  }

  const input = body as Record<string, unknown>;
  const changes: UpdateEntryInput = {};

  if ("status" in input) {
    if (!isReadingStatus(input.status)) {
      throw new ValidationError(
        "Поле status должно быть одним из: want, reading, done.",
      );
    }
    changes.status = input.status;
  }

  if ("rating" in input) {
    if (input.rating !== null && !isValidRating(input.rating)) {
      throw new ValidationError(
        "Поле rating должно быть целым числом от 1 до 5 или null.",
      );
    }
    changes.rating = input.rating as number | null;
  }

  if (changes.status === undefined && !("rating" in changes)) {
    throw new ValidationError(
      "Передайте хотя бы одно поле для обновления: status или rating.",
    );
  }

  return changes;
}
