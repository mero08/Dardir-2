"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProducts = getProducts;
exports.getProductById = getProductById;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
const http_errors_1 = __importDefault(require("http-errors"));
const prisma_1 = require("../prisma");
const validators_1 = require("../utils/validators");
async function getProducts(req, res, next) {
    try {
        const { search, category, manufacturer, activeIngredient } = req.query;
        const filters = { AND: [] };
        if (search && typeof search === "string") {
            filters.AND.push({ name: { contains: search, mode: "insensitive" } });
        }
        if (activeIngredient && typeof activeIngredient === "string") {
            filters.AND.push({
                activeIngredient: { contains: activeIngredient, mode: "insensitive" },
            });
        }
        if (category && typeof category === "string") {
            filters.AND.push({
                category: { contains: category, mode: "insensitive" },
            });
        }
        if (manufacturer && typeof manufacturer === "string") {
            filters.AND.push({
                manufacturer: { contains: manufacturer, mode: "insensitive" },
            });
        }
        const products = await prisma_1.prisma.product.findMany({
            where: filters.AND.length ? filters : undefined,
            orderBy: { createdAt: "desc" },
        });
        res.json({ success: true, data: products });
    }
    catch (error) {
        next(error);
    }
}
async function getProductById(req, res, next) {
    try {
        const product = await prisma_1.prisma.product.findUnique({
            where: { id: req.params.id },
        });
        if (!product) {
            throw (0, http_errors_1.default)(404, "Product not found");
        }
        res.json({ success: true, data: product });
    }
    catch (error) {
        next(error);
    }
}
async function createProduct(req, res, next) {
    try {
        const errors = (0, validators_1.validateProductPayload)(req.body);
        if (errors.length) {
            throw (0, http_errors_1.default)(400, errors.join(", "));
        }
        const productData = {
            name: req.body.name,
            activeIngredient: req.body.activeIngredient,
            category: req.body.category,
            manufacturer: req.body.manufacturer,
            price: req.body.price,
            stock: req.body.stock,
        };
        if (req.body.imageUrl) {
            productData.imageUrl = req.body.imageUrl;
        }
        const product = await prisma_1.prisma.product.create({
            data: productData,
        });
        res.status(201).json({ success: true, data: product });
    }
    catch (error) {
        next(error);
    }
}
async function updateProduct(req, res, next) {
    try {
        const errors = (0, validators_1.validateProductPayload)(req.body);
        if (errors.length) {
            throw (0, http_errors_1.default)(400, errors.join(", "));
        }
        const updateData = {
            name: req.body.name,
            activeIngredient: req.body.activeIngredient,
            category: req.body.category,
            manufacturer: req.body.manufacturer,
            price: req.body.price,
            stock: req.body.stock,
        };
        if (req.body.imageUrl !== undefined) {
            updateData.imageUrl = req.body.imageUrl;
        }
        const updated = await prisma_1.prisma.product.update({
            where: { id: req.params.id },
            data: updateData,
        });
        res.json({ success: true, data: updated });
    }
    catch (error) {
        if (error.code === "P2025") {
            return next((0, http_errors_1.default)(404, "Product not found"));
        }
        next(error);
    }
}
async function deleteProduct(req, res, next) {
    try {
        await prisma_1.prisma.product.delete({ where: { id: req.params.id } });
        res.json({ success: true, message: "Product removed successfully" });
    }
    catch (error) {
        if (error.code === "P2025") {
            return next((0, http_errors_1.default)(404, "Product not found"));
        }
        next(error);
    }
}
