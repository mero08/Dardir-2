import jwt from "jsonwebtoken";
import { config } from "../config";

export function signAccessToken(userId: string, role: string) {
  return jwt.sign({ sub: userId, role }, config.jwtAccessSecret, {
    expiresIn: "15m",
  });
}

export function signRefreshToken(userId: string, role: string) {
  return jwt.sign({ sub: userId, role }, config.jwtRefreshSecret, {
    expiresIn: "7d",
  });
}

export function verifyAccessToken(token: string) {
  return jwt.verify(token, config.jwtAccessSecret) as {
    sub: string;
    role: string;
  };
}

export function verifyRefreshToken(token: string) {
  return jwt.verify(token, config.jwtRefreshSecret) as {
    sub: string;
    role: string;
  };
}
