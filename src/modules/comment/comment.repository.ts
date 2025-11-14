import { BaseRepository } from "../../repositories/BaseRepository";
import CommentModel, { ICommentDoc } from "./comment.model";

class CommentRepository extends BaseRepository<ICommentDoc> {
  constructor() {
    super(CommentModel);
  }

  async findByPostWithAuthor(postId: string): Promise<ICommentDoc[]> {
    return await this.model.find({ postId }).populate("author", "name email").exec();
  }

  async findByAuthor(authorId: string): Promise<ICommentDoc[]> {
    return await this.model.find({ author: authorId }).populate("author", "name email").exec();
  }

  async countByPost(postId: string): Promise<number> {
    return await this.model.countDocuments({ postId }).exec();
  }
}

export default new CommentRepository();