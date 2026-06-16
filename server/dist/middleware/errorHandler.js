"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
function errorHandler(err, req, res, _next) {
    const status = "status" in err ? err.status : 500;
    const message = err.message || "Server error";
    if (process.env.NODE_ENV === "development") {
        return res
            .status(status)
            .json({ success: false, message, stack: err.stack });
    }
    res.status(status).json({ success: false, message });
}
