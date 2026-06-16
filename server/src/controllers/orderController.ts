import { Request, Response, NextFunction } from "express";
import createError from "http-errors";
import { prisma } from "../prisma";
import { validateOrderPayload } from "../utils/validators";
import { emitOrderCreated, emitOrderUpdated } from "../socket";
import { AuthRequest } from "../middleware/auth";

const DELIVERY_PRICE = 15;

export async function createOrder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const errors = validateOrderPayload(req.body);
    if (errors.length) {
      throw createError(400, errors.join(", "));
    }

    const userId = req.user?.id;
    if (!userId) {
      throw createError(401, "Unauthorized");
    }

    const { items, deliveryType, deliveryTimeSlot, notes } = req.body;
    const productIds = items.map((item: any) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    if (products.length !== productIds.length) {
      throw createError(400, "Some products are invalid or missing");
    }

    const orderItems = products.map((product) => {
      const item = items.find((line: any) => line.productId === product.id);
      if (!item) {
        throw createError(400, "Missing order item");
      }
      if (item.quantity > product.stock) {
        throw createError(400, `Insufficient stock for ${product.name}`);
      }
      return {
        productId: product.id,
        quantity: item.quantity,
        price: product.price,
      };
    });

    const itemsTotal = orderItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );

    const deliveryPrice = deliveryType === "NOW" ? DELIVERY_PRICE : 0;
    const totalPrice = itemsTotal + deliveryPrice;

    const order = await prisma.order.create({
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

    await Promise.all(
      orderItems.map((item) =>
        prisma.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        }),
      ),
    );

    await prisma.auditLog.create({
      data: {
        userId,
        action: "CREATE_ORDER",
        metadata: { orderId: order.id, totalPrice, deliveryType, deliveryTimeSlot },
      },
    });

    emitOrderCreated(order);
    res.status(201).json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function getOrders(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const filters: any = {};
    const status = req.query.status;
    if (status && typeof status === "string") {
      filters.status = status;
    }

    const orders = await prisma.order.findMany({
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
  } catch (error) {
    next(error);
  }
}

export async function getOrderById(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const order = await prisma.order.findUnique({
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
      throw createError(404, "Order not found");
    }

    if (req.user?.role === "VIP_CLIENT" && order.userId !== req.user?.id) {
      throw createError(403, "Forbidden");
    }

    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}

export async function updateOrderStatus(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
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
      throw createError(400, "Invalid order status");
    }

    const allowedTransitions: Record<string, string[]> = {
      PENDING: ["COMPLETED", "CANCELED"],
      CONFIRMED: ["COMPLETED", "CANCELED"],
      PREPARING: ["COMPLETED", "CANCELED"],
      OUT_FOR_DELIVERY: ["COMPLETED", "CANCELED"],
      COMPLETED: ["CANCELED"],
      CANCELED: ["COMPLETED"],
    };

    const current = await prisma.order.findUnique({
      where: { id: req.params.id },
      select: { status: true },
    });
    if (!current) {
      throw createError(404, "Order not found");
    }
    if (!allowedTransitions[current.status]?.includes(status)) {
      throw createError(
        400,
        `Cannot transition from ${current.status} to ${status}`,
      );
    }

    const order = await prisma.order.update({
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

    await prisma.auditLog.create({
      data: {
        userId: req.user?.id || "",
        action: "UPDATE_ORDER_STATUS",
        metadata: { orderId: order.id, status },
      },
    });

    emitOrderUpdated(order);
    res.json({ success: true, data: order });
  } catch (error: any) {
    if (error.code === "P2025") {
      return next(createError(404, "Order not found"));
    }
    next(error);
  }
}

export async function getOrderHistory(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user?.id },
      orderBy: { createdAt: "desc" },
      include: {
        items: { include: { product: true } },
      },
    });
    res.json({ success: true, data: orders });
  } catch (error) {
    next(error);
  }
}

export async function reorder(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  try {
    const original = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { items: true },
    });
    if (!original) {
      throw createError(404, "Original order not found");
    }
    if (original.userId !== req.user?.id) {
      throw createError(403, "Forbidden");
    }

    const productIds = original.items.map((item) => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });
    const insufficient = original.items.find((item) => {
      const product = products.find((product) => product.id === item.productId);
      return !product || item.quantity > product.stock;
    });
    if (insufficient) {
      throw createError(400, "Insufficient stock to reorder");
    }

    const order = await prisma.order.create({
      data: {
        userId: req.user?.id || "",
        totalPrice: original.items.reduce((sum, item) => {
          const product = products.find(
            (product) => product.id === item.productId,
          );
          return sum + (product?.price ?? 0) * item.quantity;
        }, 0),
        status: "PENDING",
        items: {
          create: original.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price:
              products.find((product) => product.id === item.productId)
                ?.price ?? 0,
          })),
        },
      },
    });

    await Promise.all(
      original.items.map((item) =>
        prisma.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        }),
      ),
    );

    emitOrderCreated(order);
    res.json({ success: true, data: order });
  } catch (error) {
    next(error);
  }
}
