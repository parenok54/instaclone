import { Injectable } from '@nestjs/common';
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
      include: { media: true },
    });
    return post;
  }

  async getFeed(params: { cursor?: string; limit?: number }) {
    const take = Math.min(Math.max(params.limit ?? 10, 1), 50);
    const items = await this.prisma.post.findMany({
      take: take + 1,
      orderBy: { createdAt: 'desc' },
      cursor: params.cursor ? { id: params.cursor } : undefined,
      skip: params.cursor ? 1 : 0,
      include: { media: true },
    });
    let nextCursor: string | null = null;
    if (items.length > take) {
      const last = items.pop();
      nextCursor = last!.id;
    }
    return { items, nextCursor };
  }

  async getByUser(userId: string, params: { cursor?: string; limit?: number }) {
    const take = Math.min(Math.max(params.limit ?? 10, 1), 50);
    const items = await this.prisma.post.findMany({
      where: { authorId: userId },
      take: take + 1,
      orderBy: { createdAt: 'desc' },
      cursor: params.cursor ? { id: params.cursor } : undefined,
      skip: params.cursor ? 1 : 0,
      include: { media: true },
    });
    let nextCursor: string | null = null;
    if (items.length > take) {
      const last = items.pop();
      nextCursor = last!.id;
    }
    return { items, nextCursor };
  }
}
