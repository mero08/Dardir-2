import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(__dirname, "../.env") });

if (
  process.env.NODE_ENV === "production" &&
  (!process.env.JWT_ACCESS_TOKEN_SECRET || !process.env.JWT_REFRESH_TOKEN_SECRET)
) {
  console.warn("WARNING: Using default JWT secrets in production! Set JWT_ACCESS_TOKEN_SECRET and JWT_REFRESH_TOKEN_SECRET.");
}

export const config = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL || "",
  clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
  jwtAccessSecret: process.env.JWT_ACCESS_TOKEN_SECRET || "access-secret",
  jwtRefreshSecret: process.env.JWT_REFRESH_TOKEN_SECRET || "refresh-secret",
  cookieSecure: process.env.COOKIE_SECURE === "true",
};
