/** Typed application error carrying an HTTP status + stable error code. §10.5 */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status = 400,
    public readonly field?: string,
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const Errors = {
  unauthenticated: () => new AppError("UNAUTHENTICATED", "Authentication required.", 401),
  forbidden: () => new AppError("FORBIDDEN", "Insufficient permissions.", 403),
  notFound: (what = "Resource") => new AppError("NOT_FOUND", `${what} not found.`, 404),
  badRequest: (what = "Request", field?: string) =>
    new AppError("BAD_REQUEST", `${what} is invalid.`, 400, field),
  serviceUnavailable: (what = "Service") =>
    new AppError("SERVICE_UNAVAILABLE", `${what} is not configured.`, 503),
};
