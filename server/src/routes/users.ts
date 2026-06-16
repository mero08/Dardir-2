import { Router } from "express";
import { createUser, getUsers } from "../controllers/userController";
import { authenticate, authorize } from "../middleware/auth";

const router = Router();

router.post("/", authenticate, authorize("OWNER"), createUser);
router.get("/", authenticate, authorize("OWNER"), getUsers);

export default router;
