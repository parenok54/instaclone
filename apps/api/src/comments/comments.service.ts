import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, postId: string, text: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const comment = await this.prisma.comment.create({
      data: {
        userId,
        postId,
        text,
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return {
      id: comment.id,
      postId: comment.postId,
      userId: comment.userId,
      text: comment.text,
      createdAt: comment.createdAt,
      author: {
        id: comment.author.id,
        username: comment.author.username,
        name: comment.author.profile?.name ?? null,
        avatarUrl: comment.author.profile?.avatarUrl ?? null,
      },
    };
  }

  async getByPost(postId: string) {
    const comments = await this.prisma.comment.findMany({
      where: { postId },
      orderBy: { createdAt: 'asc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return comments.map((c: any) => ({
      id: c.id,
      postId: c.postId,
      userId: c.userId,
      text: c.text,
      createdAt: c.createdAt,
      author: {
        id: c.author.id,
        username: c.author.username,
        name: c.author.profile?.name ?? null,
        avatarUrl: c.author.profile?.avatarUrl ?? null,
      },
    }));
  }

  async delete(userId: string, commentId: string) {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
      include: { post: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId && comment.post.authorId !== userId) {
      throw new ForbiddenException('You cannot delete this comment');
    }

    await this.prisma.comment.delete({ where: { id: commentId } });
    return { success: true };
  }
}
