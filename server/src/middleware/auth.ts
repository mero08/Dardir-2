import { Request, Response, NextFunction } from "express";
import createError from "http-errors";
import { verifyAccessToken } from "../utils/jwt";
import { prisma } from "../prisma";

export interface AuthRequest extends Request {
  user?: { id: string; role: string };
}

export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const token =
      req.cookies.accessToken || req.headers.authorization?.split(" ")[1];
    if (!token) {
      throw createError(401, "Authentication required");
    }

    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw createError(401, "Invalid authentication token");
    }

    req.user = { id: payload.sub, role: payload.role };
    next();
  } catch (error: any) {
    if (error.status) {
      return next(error);
    }
    next(createError(401, error?.message || "Unauthorized access"));
  }
}

export function authorize(...allowedRoles: string[]) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return next(createError(403, "Forbidden action"));
    }
    next();
  };
}
