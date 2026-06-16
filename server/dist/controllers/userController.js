"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createUser = createUser;
exports.getUsers = getUsers;
const bcrypt_1 = __importDefault(require("bcrypt"));
const http_errors_1 = __importDefault(require("http-errors"));
const prisma_1 = require("../prisma");
const validators_1 = require("../utils/validators");
async function createUser(req, res, next) {
    try {
        const errors = (0, validators_1.validateUserPayload)(req.body);
        if (errors.length) {
            throw (0, http_errors_1.default)(400, errors.join(", "));
        }
        const existingUser = await prisma_1.prisma.user.findFirst({
            where: {
                OR: [{ username: req.body.username }, { phone: req.body.phone }],
            },
        });
        if (existingUser) {
            throw (0, http_errors_1.default)(409, "Username or phone already in use");
        }
        const passwordHash = await bcrypt_1.default.hash(req.body.password, 10);
        const user = await prisma_1.prisma.user.create({
            data: {
                fullName: req.body.fullName,
                username: req.body.username,
                phone: req.body.phone,
                passwordHash,
                role: req.body.role,
                address: req.body.address,
            },
        });
        await prisma_1.prisma.auditLog.create({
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
    }
    catch (error) {
        next(error);
    }
}
async function getUsers(req, res, next) {
    try {
        const users = await prisma_1.prisma.user.findMany({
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
    }
    catch (error) {
        next(error);
    }
}
