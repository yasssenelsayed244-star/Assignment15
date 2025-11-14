import postRepository from "./post.repository";
import { CreatePostDTO } from "./post.dto";

export const createPost = async (dto: CreatePostDTO) => {
  return await postRepository.create(dto as any);
};

export const getAllPosts = async () => {
  return await postRepository.findAllWithAuthor();
};

export const getPostById = async (postId: string) => {
  return await postRepository.findByIdWithAuthor(postId);
};

export const getPostsByAuthor = async (authorId: string) => {
  return await postRepository.findByAuthor(authorId);
};