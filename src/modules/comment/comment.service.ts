import commentRepository from "./comment.repository";
import { CreateCommentDTO } from "./comment.dto";

export const addComment = async (dto: CreateCommentDTO) => {
  return await commentRepository.create(dto as any);
};

export const getCommentsByPost = async (postId: string) => {
  return await commentRepository.findByPostWithAuthor(postId);
};

export const getCommentsByAuthor = async (authorId: string) => {
  return await commentRepository.findByAuthor(authorId);
};

export const getCommentsCountByPost = async (postId: string) => {
  return await commentRepository.countByPost(postId);
};