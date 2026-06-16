"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const userController_1 = require("../controllers/userController");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post("/", auth_1.authenticate, (0, auth_1.authorize)("OWNER"), userController_1.createUser);
router.get("/", auth_1.authenticate, (0, auth_1.authorize)("OWNER"), userController_1.getUsers);
exports.default = router;
