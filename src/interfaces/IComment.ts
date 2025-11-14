export interface IComment {
  postId: string;
  author: string; // user id
  content: string;
  createdAt?: Date;
}
