import { Router } from "express";
import { getUsers } from "./user.controller";
import { protect, restrictTo } from "../auth/auth.middleware";

const router = Router();

// Protected routes - only admins can view all users
router.get("/", protect, restrictTo("admin"), getUsers);

export default router;