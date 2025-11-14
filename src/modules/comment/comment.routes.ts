import { Router } from "express";
import { createComment, fetchComments } from "./comment.controller";
import { validateCreateComment } from "./comment.validation";
import { protect } from "../auth/auth.middleware";

const router = Router();

router.post("/", protect, validateCreateComment, createComment);
router.get("/:postId", protect, fetchComments);

export default router;
