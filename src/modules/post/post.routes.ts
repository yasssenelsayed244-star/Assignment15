import { Router } from "express";
import { addPost, fetchPosts } from "./post.controller";
import { validateCreatePost } from "./post.validation";
import { protect } from "../auth/auth.middleware";

const router = Router();

router.post("/", protect, validateCreatePost, addPost);
router.get("/", protect, fetchPosts);

export default router;
