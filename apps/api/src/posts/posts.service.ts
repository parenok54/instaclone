import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePostDto } from './dto/create-post.dto';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreatePostDto) {
    const post = await this.prisma.post.create({
      data: {
        authorId: userId,
        caption: dto.caption ?? null,
        media: {
          create: (dto.media || []).map((m) => ({
            url: m.url,
            type: m.type ?? 'IMAGE',
            width: m.width ?? null,
            height: m.height ?? null,
            duration: m.duration ?? null,
          })),
        },
      },
      include: {
        media: true,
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
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
      },
    });

    return {
      ...post,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
      isLikedByMe: false,
    };
  }

  async getFeed(params: { cursor?: string; limit?: number; currentUserId?: string }) {
    const take = Math.min(Math.max(params.limit ?? 10, 1), 50);
    const items = await this.prisma.post.findMany({
      take: take + 1,
      orderBy: { createdAt: 'desc' },
      cursor: params.cursor ? { id: params.cursor } : undefined,
      skip: params.cursor ? 1 : 0,
      include: {
        media: true,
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
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: params.currentUserId
          ? {
              where: { userId: params.currentUserId },
              select: { userId: true },
            }
          : false,
        comments: {
          take: 3,
          orderBy: { createdAt: 'asc' },
          include: {
            author: {
              select: {
                id: true,
                username: true,
              },
            },
          },
        },
      },
    });

    let nextCursor: string | null = null;
    if (items.length > take) {
      const last = items.pop();
      nextCursor = last!.id;
    }

    const formatted = items.map((p: any) => {
      const isLikedByMe = Array.isArray(p.likes) && p.likes.length > 0;
      return {
        id: p.id,
        authorId: p.authorId,
        caption: p.caption,
        createdAt: p.createdAt,
        media: p.media,
        author: {
          id: p.author.id,
          username: p.author.username,
          name: p.author.profile?.name ?? null,
          avatarUrl: p.author.profile?.avatarUrl ?? null,
        },
        likesCount: p._count.likes,
        commentsCount: p._count.comments,
        isLikedByMe,
        previewComments: p.comments.map((c: any) => ({
          id: c.id,
          text: c.text,
          author: c.author.username,
        })),
      };
    });

    return { items: formatted, nextCursor };
  }

  async getByUser(userId: string, params: { cursor?: string; limit?: number; currentUserId?: string }) {
    const take = Math.min(Math.max(params.limit ?? 12, 1), 50);
    const items = await this.prisma.post.findMany({
      where: { authorId: userId },
      take: take + 1,
      orderBy: { createdAt: 'desc' },
      cursor: params.cursor ? { id: params.cursor } : undefined,
      skip: params.cursor ? 1 : 0,
      include: {
        media: true,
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
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: params.currentUserId
          ? {
              where: { userId: params.currentUserId },
              select: { userId: true },
            }
          : false,
      },
    });

    let nextCursor: string | null = null;
    if (items.length > take) {
      const last = items.pop();
      nextCursor = last!.id;
    }

    const formatted = items.map((p: any) => {
      const isLikedByMe = Array.isArray(p.likes) && p.likes.length > 0;
      return {
        id: p.id,
        authorId: p.authorId,
        caption: p.caption,
        createdAt: p.createdAt,
        media: p.media,
        author: {
          id: p.author.id,
          username: p.author.username,
          name: p.author.profile?.name ?? null,
          avatarUrl: p.author.profile?.avatarUrl ?? null,
        },
        likesCount: p._count.likes,
        commentsCount: p._count.comments,
        isLikedByMe,
      };
    });

    return { items: formatted, nextCursor };
  }

  async getById(postId: string, currentUserId?: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId },
      include: {
        media: true,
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
        _count: {
          select: {
            likes: true,
            comments: true,
          },
        },
        likes: currentUserId
          ? {
              where: { userId: currentUserId },
              select: { userId: true },
            }
          : false,
        comments: {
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
        },
      },
    });

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const isLikedByMe = Array.isArray(post.likes) && post.likes.length > 0;

    return {
      id: post.id,
      authorId: post.authorId,
      caption: post.caption,
      createdAt: post.createdAt,
      media: post.media,
      author: {
        id: post.author.id,
        username: post.author.username,
        name: post.author.profile?.name ?? null,
        avatarUrl: post.author.profile?.avatarUrl ?? null,
      },
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
      isLikedByMe,
      comments: post.comments.map((c: any) => ({
        id: c.id,
        text: c.text,
        createdAt: c.createdAt,
        author: {
          id: c.author.id,
          username: c.author.username,
          name: c.author.profile?.name ?? null,
          avatarUrl: c.author.profile?.avatarUrl ?? null,
        },
      })),
    };
  }

  async delete(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({ where: { id: postId } });
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.authorId !== userId) {
      throw new ForbiddenException('You can only delete your own posts');
    }

    await this.prisma.$transaction([
      this.prisma.media.deleteMany({ where: { postId } }),
      this.prisma.like.deleteMany({ where: { postId } }),
      this.prisma.comment.deleteMany({ where: { postId } }),
      this.prisma.post.delete({ where: { id: postId } }),
    ]);

    return { success: true };
  }
}
