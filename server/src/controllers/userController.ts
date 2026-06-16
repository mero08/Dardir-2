import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import createError from "http-errors";
import { prisma } from "../prisma";
import { validateUserPayload } from "../utils/validators";
import { AuthRequest } from "../middleware/auth";

export async function createUser(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const errors = validateUserPayload(req.body);
    if (errors.length) {
      throw createError(400, errors.join(", "));
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ username: req.body.username }, { phone: req.body.phone }],
      },
    });
    if (existingUser) {
      throw createError(409, "Username or phone already in use");
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await prisma.user.create({
      data: {
        fullName: req.body.fullName,
        username: req.body.username,
        phone: req.body.phone,
        passwordHash,
        role: req.body.role,
        address: req.body.address,
      },
    });

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id || "",
        action: "CREATE_USER",
        metadata: { userId: user.id, role: user.role },
      },
    });

    res
      .status(201)
      .json({
        success: true,
        data: { id: user.id, username: user.username, role: user.role },
      });
  } catch (error) {
    next(error);
  }
}

export async function getUsers(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        fullName: true,
        username: true,
        phone: true,
        role: true,
        address: true,
        createdAt: true,
      },
    });
    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
}
