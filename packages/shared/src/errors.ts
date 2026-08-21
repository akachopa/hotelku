export class AppError extends Error {
  readonly code: string;
  readonly status: number;
  readonly details: Record<string, unknown>;

  constructor(code: string, message: string, status = 400, details: Record<string, unknown> = {}) {
    super(message);
    this.name = "AppError";
    this.code = code;
    this.status = status;
    this.details = details;
  }
}

export function errorPayload(error: unknown, requestId: string) {
  if (error instanceof AppError) {
    return {
      error: {
        code: error.code,
        message: error.message,
        details: error.details,
        requestId,
      },
    };
  }
  return {
    error: {
      code: "INTERNAL_ERROR",
      message: "Terjadi kesalahan internal.",
      details: {},
      requestId,
    },
  };
}
