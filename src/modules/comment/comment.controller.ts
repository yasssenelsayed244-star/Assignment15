import { Response } from "express";
import { addComment, getCommentsByPost } from "./comment.service";
import postRepository from "../post/post.repository";
import { createdResponse, successResponse, errorResponse } from "../../utils/response";
import { notifyNewComment } from "../../services/socket.service";
import { AuthenticatedRequest } from "../auth/auth.middleware";

export const createComment = async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user._id) {
      return errorResponse(res, { status: 401, message: "Unauthorized" });
    }
    const authorId = req.user._id.toString();
    const comment = await addComment({ ...req.body, author: authorId });
    
    // الحصول على المنشور لمعرفة صاحبه
    const post = await postRepository.findById(comment.postId.toString());
    
    if (post) {
      // إرسال إشعار real-time لصاحب المنشور
      notifyNewComment(comment, post.author.toString());
    }
    
    return createdResponse(res, comment, "Comment added");
  } catch (err) {
    return errorResponse(res, err);
  }
};

export const fetchComments = async (req: AuthenticatedRequest, res: Response) => {
  try {
    const postId = req.params.postId;
    const comments = await getCommentsByPost(postId);
    return successResponse(res, comments, "Comments fetched");
  } catch (err) {
    return errorResponse(res, err);
  }
};