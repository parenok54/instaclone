import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class LikesService {
  constructor(private readonly prisma: PrismaService) {}

  async toggleLike(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const existing = await this.prisma.like.findUnique({
      where: {
        userId_postId: {
          userId,
          postId,
        },
      },
    });

    let liked = false;
    if (existing) {
      await this.prisma.like.delete({
        where: {
          userId_postId: {
            userId,
            postId,
          },
        },
      });
      liked = false;
    } else {
      await this.prisma.like.create({
        data: {
          userId,
          postId,
        },
      });
      liked = true;
    }

    const count = await this.prisma.like.count({ where: { postId } });
    return { liked, count };
  }

  async getLikes(postId: string) {
    const likes = await this.prisma.like.findMany({
      where: { postId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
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

    return likes.map((l: any) => ({
      userId: l.userId,
      username: l.user.username,
      name: l.user.profile?.name ?? null,
      avatarUrl: l.user.profile?.avatarUrl ?? null,
      createdAt: l.createdAt,
    }));
  }
}
