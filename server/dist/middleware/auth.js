"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.authorize = authorize;
const http_errors_1 = __importDefault(require("http-errors"));
const jwt_1 = require("../utils/jwt");
const prisma_1 = require("../prisma");
async function authenticate(req, res, next) {
    try {
        const token = req.cookies.accessToken || req.headers.authorization?.split(" ")[1];
        if (!token) {
            throw (0, http_errors_1.default)(401, "Authentication required");
        }
        const payload = (0, jwt_1.verifyAccessToken)(token);
        const user = await prisma_1.prisma.user.findUnique({ where: { id: payload.sub } });
        if (!user) {
            throw (0, http_errors_1.default)(401, "Invalid authentication token");
        }
        req.user = { id: payload.sub, role: payload.role };
        next();
    }
    catch (error) {
        if (error.status) {
            return next(error);
        }
        next((0, http_errors_1.default)(401, error?.message || "Unauthorized access"));
    }
}
function authorize(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return next((0, http_errors_1.default)(403, "Forbidden action"));
        }
        next();
    };
}
