export class AppError extends Error {
  statusCode: number;
  errors?: unknown;
  isOperational = true;

  constructor(statusCode: number, message: string, errors?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

export const asyncHandler = <T extends (...args: any[]) => Promise<any>>(fn: T) =>
  (req: any, res: any, next: any) => Promise.resolve(fn(req, res, next)).catch(next);
