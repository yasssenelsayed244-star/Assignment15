import { Response } from "express";
import { createPost, getAllPosts } from "./post.service";
import { createdResponse, successResponse, errorResponse } from "../../utils/response";
import { AuthenticatedRequest } from "../auth/auth.middleware";

export const addPost = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const authorId = req.user._id.toString();
    const post = await createPost({ ...req.body, author: authorId });
    return createdResponse(res, post, "Post created");
  } catch (err) {
    return errorResponse(res, err);
  }
};

export const fetchPosts = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const posts = await getAllPosts();
    return successResponse(res, posts, "Posts fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};
