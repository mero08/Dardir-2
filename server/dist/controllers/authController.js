"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.login = login;
exports.refreshToken = refreshToken;
exports.logout = logout;
exports.profile = profile;
const bcrypt_1 = __importDefault(require("bcrypt"));
const http_errors_1 = __importDefault(require("http-errors"));
const prisma_1 = require("../prisma");
const config_1 = require("../config");
const jwt_1 = require("../utils/jwt");
const validators_1 = require("../utils/validators");
async function login(req, res, next) {
    try {
        const errors = (0, validators_1.validateLoginPayload)(req.body);
        if (errors.length) {
            throw (0, http_errors_1.default)(400, errors.join(", "));
        }
        const username = req.body.username.trim();
        const password = req.body.password;
        const user = await prisma_1.prisma.user.findUnique({ where: { username } });
        if (!user) {
            throw (0, http_errors_1.default)(401, "Invalid credentials");
        }
        const validPassword = await bcrypt_1.default.compare(password, user.passwordHash);
        if (!validPassword) {
            throw (0, http_errors_1.default)(401, "Invalid credentials");
        }
        const accessToken = (0, jwt_1.signAccessToken)(user.id, user.role);
        const refreshToken = (0, jwt_1.signRefreshToken)(user.id, user.role);
        const cookieSecure = config_1.config.nodeEnv === "production";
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
    }
    catch (error) {
        next(error);
    }
}
async function refreshToken(req, res, next) {
    try {
        const token = req.cookies.refreshToken;
        if (!token) {
            throw (0, http_errors_1.default)(401, "Refresh token missing");
        }
        const payload = (0, jwt_1.verifyRefreshToken)(token);
        const user = await prisma_1.prisma.user.findUnique({ where: { id: payload.sub } });
        if (!user) {
            throw (0, http_errors_1.default)(401, "Invalid refresh token");
        }
        const newAccessToken = (0, jwt_1.signAccessToken)(user.id, user.role);
        const newRefreshToken = (0, jwt_1.signRefreshToken)(user.id, user.role);
        const cookieSecure = config_1.config.nodeEnv === "production";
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
    }
    catch (error) {
        next(error);
    }
}
async function logout(req, res, next) {
    try {
        const cookieSecure = config_1.config.nodeEnv === "production";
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
    }
    catch (error) {
        next(error);
    }
}
async function profile(req, res, next) {
    try {
        const userId = req.user?.id;
        if (!userId) {
            throw (0, http_errors_1.default)(401, "Authentication required");
        }
        const user = await prisma_1.prisma.user.findUnique({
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
            throw (0, http_errors_1.default)(401, "User not found");
        }
        res.json({ success: true, data: user });
    }
    catch (error) {
        next(error);
    }
}
