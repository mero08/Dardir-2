import { Request, Response, NextFunction } from "express";
import bcrypt from "bcrypt";
import createError from "http-errors";
import { prisma } from "../prisma";
import { config } from "../config";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt";
import { validateLoginPayload } from "../utils/validators";
import { AuthRequest } from "../middleware/auth";

export async function login(req: Request, res: Response, next: NextFunction) {
  try {
    const errors = validateLoginPayload(req.body);
    if (errors.length) {
      throw createError(400, errors.join(", "));
    }

    const username = req.body.username.trim();
    const password = req.body.password;

    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
      throw createError(401, "Invalid credentials");
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      throw createError(401, "Invalid credentials");
    }

    const accessToken = signAccessToken(user.id, user.role);
    const refreshToken = signRefreshToken(user.id, user.role);

    const cookieSecure = config.nodeEnv === "production";

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.json({
      success: true,
      data: {
        id: user.id,
        fullName: user.fullName,
        username: user.username,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function refreshToken(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const token = req.cookies.refreshToken;
    if (!token) {
      throw createError(401, "Refresh token missing");
    }

    const payload = verifyRefreshToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      throw createError(401, "Invalid refresh token");
    }

    const newAccessToken = signAccessToken(user.id, user.role);
    const newRefreshToken = signRefreshToken(user.id, user.role);

    const cookieSecure = config.nodeEnv === "production";

    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.json({ success: true });
  } catch (error) {
    next(error);
  }
}

export async function logout(req: Request, res: Response, next: NextFunction) {
  try {
    const cookieSecure = config.nodeEnv === "production";
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: "lax",
      path: "/",
    });
    res.clearCookie("refreshToken", {
      httpOnly: true,
      secure: cookieSecure,
      sameSite: "lax",
      path: "/",
    });
    res.json({ success: true, message: "Logged out successfully" });
  } catch (error) {
    next(error);
  }
}

export async function profile(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const userId = req.user?.id;
    if (!userId) {
      throw createError(401, "Authentication required");
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        fullName: true,
        username: true,
        phone: true,
        role: true,
        address: true,
      },
    });
    if (!user) {
      throw createError(401, "User not found");
    }
    res.json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
}