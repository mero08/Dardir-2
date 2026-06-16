"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateLoginPayload = validateLoginPayload;
exports.validateProductPayload = validateProductPayload;
exports.validateOrderPayload = validateOrderPayload;
exports.validateUserPayload = validateUserPayload;
function validateLoginPayload(body) {
    const errors = [];
    if (!body.username ||
        typeof body.username !== "string" ||
        body.username.trim().length < 3) {
        errors.push("Username is required and must be at least 3 characters");
    }
    if (!body.password ||
        typeof body.password !== "string" ||
        body.password.length < 8) {
        errors.push("Password is required and must be at least 8 characters");
    }
    return errors;
}
function validateProductPayload(body) {
    const errors = [];
    if (!body.name || typeof body.name !== "string") {
        errors.push("Product name is required");
    }
    if (!body.activeIngredient || typeof body.activeIngredient !== "string") {
        errors.push("Active ingredient is required");
    }
    if (!body.category || typeof body.category !== "string") {
        errors.push("Category is required");
    }
    if (!body.manufacturer || typeof body.manufacturer !== "string") {
        errors.push("Manufacturer is required");
    }
    if (typeof body.price !== "number" || body.price <= 0) {
        errors.push("Price must be a positive number");
    }
    if (typeof body.stock !== "number" || body.stock < 0) {
        errors.push("Stock must be a non-negative integer");
    }
    return errors;
}
function validateOrderPayload(body) {
    const errors = [];
    if (!Array.isArray(body.items) || body.items.length === 0) {
        errors.push("Order items are required");
    }
    if (!body.address || typeof body.address !== "string") {
        errors.push("Shipping address is required");
    }
    if (body.deliveryType && !["SCHEDULED", "NOW"].includes(body.deliveryType)) {
        errors.push("Delivery type must be SCHEDULED or NOW");
    }
    if (body.deliveryType === "SCHEDULED" && (!body.deliveryTimeSlot || typeof body.deliveryTimeSlot !== "string")) {
        errors.push("Delivery time slot is required for scheduled delivery");
    }
    body.items?.forEach((item, index) => {
        if (!item.productId || typeof item.productId !== "string") {
            errors.push(`Item ${index + 1}: productId is required`);
        }
        if (typeof item.quantity !== "number" || item.quantity <= 0) {
            errors.push(`Item ${index + 1}: quantity must be greater than zero`);
        }
    });
    return errors;
}
function validateUserPayload(body) {
    const errors = [];
    if (!body.fullName || typeof body.fullName !== "string") {
        errors.push("Full name is required");
    }
    if (!body.username ||
        typeof body.username !== "string" ||
        body.username.trim().length < 3) {
        errors.push("Username is required and must be at least 3 characters");
    }
    if (!body.phone || typeof body.phone !== "string") {
        errors.push("Phone number is required");
    }
    if (!body.password ||
        typeof body.password !== "string" ||
        body.password.length < 8) {
        errors.push("Password must be at least 8 characters");
    }
    if (!["OWNER", "STAFF", "VIP_CLIENT"].includes(body.role)) {
        errors.push("Role must be OWNER, STAFF, or VIP_CLIENT");
    }
    if (!body.address || typeof body.address !== "string") {
        errors.push("Address is required");
    }
    return errors;
}
