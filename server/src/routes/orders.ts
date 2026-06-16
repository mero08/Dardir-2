import { Router } from "express";
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrderStatus,
  getOrderHistory,
  reorder,
} from "../controllers/orderController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.post("/", authenticate, authorize("VIP_CLIENT"), createOrder);
router.get("/history", authenticate, authorize("VIP_CLIENT"), getOrderHistory);
router.get("/", authenticate, authorize("OWNER", "STAFF"), getOrders);
router.get("/:id", authenticate, getOrderById);
router.patch(
  "/:id/status",
  authenticate,
  authorize("OWNER", "STAFF"),
  updateOrderStatus,
);
router.post("/:id/reorder", authenticate, authorize("VIP_CLIENT"), reorder);

export default router;
