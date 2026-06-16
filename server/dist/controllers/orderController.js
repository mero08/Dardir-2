"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.getOrders = getOrders;
exports.getOrderById = getOrderById;
exports.updateOrderStatus = updateOrderStatus;
exports.getOrderHistory = getOrderHistory;
exports.reorder = reorder;
const http_errors_1 = __importDefault(require("http-errors"));
const prisma_1 = require("../prisma");
const validators_1 = require("../utils/validators");
const socket_1 = require("../socket");
const DELIVERY_PRICE = 15;
async function createOrder(req, res, next) {
    try {
        const errors = (0, validators_1.validateOrderPayload)(req.body);
        if (errors.length) {
            throw (0, http_errors_1.default)(400, errors.join(", "));
        }
        const userId = req.user?.id;
        if (!userId) {
            throw (0, http_errors_1.default)(401, "Unauthorized");
        }
        const { items, deliveryType, deliveryTimeSlot, notes } = req.body;
        const productIds = items.map((item) => item.productId);
        const products = await prisma_1.prisma.product.findMany({
            where: { id: { in: productIds } },
        });
        if (products.length !== productIds.length) {
            throw (0, http_errors_1.default)(400, "Some products are invalid or missing");
        }
        const orderItems = products.map((product) => {
            const item = items.find((line) => line.productId === product.id);
            if (!item) {
                throw (0, http_errors_1.default)(400, "Missing order item");
            }
            if (item.quantity > product.stock) {
                throw (0, http_errors_1.default)(400, `Insufficient stock for ${product.name}`);
            }
            return {
                productId: product.id,
                quantity: item.quantity,
                price: product.price,
            };
        });
        const itemsTotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const deliveryPrice = deliveryType === "NOW" ? DELIVERY_PRICE : 0;
        const totalPrice = itemsTotal + deliveryPrice;
        const order = await prisma_1.prisma.order.create({
            data: {
                userId,
                totalPrice,
                deliveryPrice,
                deliveryType: deliveryType || null,
                deliveryTimeSlot: deliveryTimeSlot || null,
                notes: notes || null,
                status: "PENDING",
                items: {
                    create: orderItems,
                },
            },
            include: {
                items: true,
            },
        });
        await Promise.all(orderItems.map((item) => prisma_1.prisma.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
        })));
        await prisma_1.prisma.auditLog.create({
            data: {
                userId,
                action: "CREATE_ORDER",
                metadata: { orderId: order.id, totalPrice, deliveryType, deliveryTimeSlot },
            },
        });
        (0, socket_1.emitOrderCreated)(order);
        res.status(201).json({ success: true, data: order });
    }
    catch (error) {
        next(error);
    }
}
async function getOrders(req, res, next) {
    try {
        const filters = {};
        const status = req.query.status;
        if (status && typeof status === "string") {
            filters.status = status;
        }
        const orders = await prisma_1.prisma.order.findMany({
            where: filters,
            orderBy: { createdAt: "desc" },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        phone: true,
                        role: true,
                        address: true,
                        createdAt: true,
                    },
                },
                items: {
                    include: { product: true },
                },
            },
        });
        res.json({ success: true, data: orders });
    }
    catch (error) {
        next(error);
    }
}
async function getOrderById(req, res, next) {
    try {
        const order = await prisma_1.prisma.order.findUnique({
            where: { id: req.params.id },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        phone: true,
                        role: true,
                        address: true,
                        createdAt: true,
                    },
                },
                items: { include: { product: true } },
            },
        });
        if (!order) {
            throw (0, http_errors_1.default)(404, "Order not found");
        }
        if (req.user?.role === "VIP_CLIENT" && order.userId !== req.user?.id) {
            throw (0, http_errors_1.default)(403, "Forbidden");
        }
        res.json({ success: true, data: order });
    }
    catch (error) {
        next(error);
    }
}
async function updateOrderStatus(req, res, next) {
    try {
        const { status } = req.body;
        const validStatuses = [
            "PENDING",
            "CONFIRMED",
            "PREPARING",
            "OUT_FOR_DELIVERY",
            "COMPLETED",
            "CANCELED",
        ];
        if (!validStatuses.includes(status)) {
            throw (0, http_errors_1.default)(400, "Invalid order status");
        }
        const allowedTransitions = {
            PENDING: ["COMPLETED", "CANCELED"],
            CONFIRMED: ["COMPLETED", "CANCELED"],
            PREPARING: ["COMPLETED", "CANCELED"],
            OUT_FOR_DELIVERY: ["COMPLETED", "CANCELED"],
            COMPLETED: ["CANCELED"],
            CANCELED: ["COMPLETED"],
        };
        const current = await prisma_1.prisma.order.findUnique({
            where: { id: req.params.id },
            select: { status: true },
        });
        if (!current) {
            throw (0, http_errors_1.default)(404, "Order not found");
        }
        if (!allowedTransitions[current.status]?.includes(status)) {
            throw (0, http_errors_1.default)(400, `Cannot transition from ${current.status} to ${status}`);
        }
        const order = await prisma_1.prisma.order.update({
            where: { id: req.params.id },
            data: { status },
            include: {
                user: {
                    select: {
                        id: true,
                        fullName: true,
                        username: true,
                        phone: true,
                        role: true,
                        address: true,
                        createdAt: true,
                    },
                },
                items: { include: { product: true } },
            },
        });
        await prisma_1.prisma.auditLog.create({
            data: {
                userId: req.user?.id || "",
                action: "UPDATE_ORDER_STATUS",
                metadata: { orderId: order.id, status },
            },
        });
        (0, socket_1.emitOrderUpdated)(order);
        res.json({ success: true, data: order });
    }
    catch (error) {
        if (error.code === "P2025") {
            return next((0, http_errors_1.default)(404, "Order not found"));
        }
        next(error);
    }
}
async function getOrderHistory(req, res, next) {
    try {
        const orders = await prisma_1.prisma.order.findMany({
            where: { userId: req.user?.id },
            orderBy: { createdAt: "desc" },
            include: {
                items: { include: { product: true } },
            },
        });
        res.json({ success: true, data: orders });
    }
    catch (error) {
        next(error);
    }
}
async function reorder(req, res, next) {
    try {
        const original = await prisma_1.prisma.order.findUnique({
            where: { id: req.params.id },
            include: { items: true },
        });
        if (!original) {
            throw (0, http_errors_1.default)(404, "Original order not found");
        }
        if (original.userId !== req.user?.id) {
            throw (0, http_errors_1.default)(403, "Forbidden");
        }
        const productIds = original.items.map((item) => item.productId);
        const products = await prisma_1.prisma.product.findMany({
            where: { id: { in: productIds } },
        });
        const insufficient = original.items.find((item) => {
            const product = products.find((product) => product.id === item.productId);
            return !product || item.quantity > product.stock;
        });
        if (insufficient) {
            throw (0, http_errors_1.default)(400, "Insufficient stock to reorder");
        }
        const order = await prisma_1.prisma.order.create({
            data: {
                userId: req.user?.id || "",
                totalPrice: original.items.reduce((sum, item) => {
                    const product = products.find((product) => product.id === item.productId);
                    return sum + (product?.price ?? 0) * item.quantity;
                }, 0),
                status: "PENDING",
                items: {
                    create: original.items.map((item) => ({
                        productId: item.productId,
                        quantity: item.quantity,
                        price: products.find((product) => product.id === item.productId)
                            ?.price ?? 0,
                    })),
                },
            },
        });
        await Promise.all(original.items.map((item) => prisma_1.prisma.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
        })));
        (0, socket_1.emitOrderCreated)(order);
        res.json({ success: true, data: order });
    }
    catch (error) {
        next(error);
    }
}
