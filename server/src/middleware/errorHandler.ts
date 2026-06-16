import { Request, Response, NextFunction } from "express";
import { HttpError } from "http-errors";

export function errorHandler(
  err: Error | HttpError,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  const status = "status" in err ? (err as any).status : 500;
  const message = err.message || "Server error";

  if (process.env.NODE_ENV === "development") {
    return res
      .status(status)
      .json({ success: false, message, stack: err.stack });
  }

  res.status(status).json({ success: false, message });
}
