export type DomainErrorCode =
  | "bad_request"
  | "unauthorized"
  | "forbidden"
  | "not_found"
  | "conflict"
  | "validation"
  | "gone";

const STATUS: Record<DomainErrorCode, number> = {
  bad_request: 400,
  unauthorized: 401,
  forbidden: 403,
  not_found: 404,
  conflict: 409,
  validation: 422,
  gone: 410,
};

const TITLES: Record<DomainErrorCode, string> = {
  bad_request: "Bad Request",
  unauthorized: "Unauthorized",
  forbidden: "Forbidden",
  not_found: "Not Found",
  conflict: "Conflict",
  validation: "Validation Failed",
  gone: "Gone",
};

/** Typed domain error. HTTP maps it to RFC 9457 problem JSON; never branch on message. */
export class DomainError extends Error {
  readonly code: DomainErrorCode;
  readonly status: number;
  readonly title: string;

  constructor(code: DomainErrorCode, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.status = STATUS[code];
    this.title = TITLES[code];
  }

  static badRequest(message = "Bad request") {
    return new DomainError("bad_request", message);
  }
  static unauthorized(message = "Sign in required") {
    return new DomainError("unauthorized", message);
  }
  static forbidden(message = "You do not have access to this resource") {
    return new DomainError("forbidden", message);
  }
  static notFound(message = "Resource not found") {
    return new DomainError("not_found", message);
  }
  static conflict(message = "Resource already exists") {
    return new DomainError("conflict", message);
  }
  static validation(message = "Invalid input") {
    return new DomainError("validation", message);
  }
  static gone(message = "Resource is no longer available") {
    return new DomainError("gone", message);
  }
}

export function isDomainError(error: unknown): error is DomainError {
  return error instanceof DomainError;
}
