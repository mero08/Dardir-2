import { Router } from "express";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/productController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.get("/", authenticate, getProducts);
router.get("/:id", authenticate, getProductById);
router.post("/", authenticate, authorize("OWNER"), createProduct);
router.put("/:id", authenticate, authorize("OWNER"), updateProduct);
router.delete("/:id", authenticate, authorize("OWNER"), deleteProduct);

export default router;
