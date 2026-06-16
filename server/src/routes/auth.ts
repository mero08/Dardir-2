import { Router } from "express";
import {
  login,
  refreshToken,
  logout,
  profile,
} from "../controllers/authController";
import { authenticate } from "../middleware/auth";

const router = Router();

router.post("/login", login);
router.post("/refresh", refreshToken);
router.post("/logout", logout);
router.get("/profile", authenticate, profile);

export default router;
