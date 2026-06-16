import { Request, Response, NextFunction } from "express";
import createError from "http-errors";
import { prisma } from "../prisma";
import { validateProductPayload } from "../utils/validators";

export async function getProducts(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { search, category, manufacturer, activeIngredient } = req.query;
    const filters: any = { AND: [] };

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

    const products = await prisma.product.findMany({
      where: filters.AND.length ? filters : undefined,
      orderBy: { createdAt: "desc" },
    });

    res.json({ success: true, data: products });
  } catch (error) {
    next(error);
  }
}

export async function getProductById(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
    });
    if (!product) {
      throw createError(404, "Product not found");
    }
    res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function createProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const errors = validateProductPayload(req.body);
    if (errors.length) {
      throw createError(400, errors.join(", "));
    }

    const productData: any = {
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

    const product = await prisma.product.create({
      data: productData,
    });

    res.status(201).json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}

export async function updateProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const errors = validateProductPayload(req.body);
    if (errors.length) {
      throw createError(400, errors.join(", "));
    }

    const updateData: any = {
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

    const updated = await prisma.product.update({
      where: { id: req.params.id },
      data: updateData,
    });

    res.json({ success: true, data: updated });
  } catch (error: any) {
    if (error.code === "P2025") {
      return next(createError(404, "Product not found"));
    }
    next(error);
  }
}

export async function deleteProduct(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: "Product removed successfully" });
  } catch (error: any) {
    if (error.code === "P2025") {
      return next(createError(404, "Product not found"));
    }
    next(error);
  }
}
