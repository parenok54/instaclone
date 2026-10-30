import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export type ProfileDTO = {
  id: string;
  userId: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string | null;
};

@Injectable()
export class ProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getOrCreateMyProfile(userId: string): Promise<ProfileDTO> {
    let profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile) {
      profile = await this.prisma.profile.create({ data: { userId } });
    }
    return profile as ProfileDTO;
  }

  async getMyProfile(userId: string): Promise<ProfileDTO | null> {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    return (profile as ProfileDTO) ?? null;
  }

  async updateMyProfile(
    userId: string,
    data: { name?: string | null; bio?: string | null; avatarUrl?: string | null },
  ): Promise<ProfileDTO> {
    const profile = await this.prisma.profile.upsert({
      where: { userId },
      update: {
        name: data.name ?? undefined,
        bio: data.bio ?? undefined,
        avatarUrl: data.avatarUrl ?? undefined,
      },
      create: {
        userId,
        name: data.name ?? null,
        bio: data.bio ?? null,
        avatarUrl: data.avatarUrl ?? null,
      },
    });
    return profile as ProfileDTO;
  }

  async getByUsername(username: string, currentUserId?: string) {
    const user = await this.prisma.user.findUnique({
      where: { username },
      include: {
        profile: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const [postsCount, followersCount, followingCount, isFollowingRecord] = await Promise.all([
      this.prisma.post.count({ where: { authorId: user.id } }),
      this.prisma.follow.count({ where: { followeeId: user.id } }),
      this.prisma.follow.count({ where: { followerId: user.id } }),
      currentUserId && currentUserId !== user.id
        ? this.prisma.follow.findUnique({
            where: {
              followerId_followeeId: {
                followerId: currentUserId,
                followeeId: user.id,
              },
            },
          })
        : null,
    ]);

    return {
      id: user.id,
      username: user.username,
      name: user.profile?.name ?? null,
      bio: user.profile?.bio ?? null,
      avatarUrl: user.profile?.avatarUrl ?? null,
      postsCount,
      followersCount,
      followingCount,
      isFollowing: !!isFollowingRecord,
      isMe: currentUserId === user.id,
    };
  }

  async search(query: string) {
    if (!query || query.trim().length === 0) return [];
    const q = query.trim().toLowerCase();

    const users = await this.prisma.user.findMany({
      where: {
        OR: [
          { username: { contains: q, mode: 'insensitive' } },
          { profile: { name: { contains: q, mode: 'insensitive' } } },
        ],
      },
      take: 20,
      include: {
        profile: true,
      },
    });

    return users.map((u: any) => ({
      id: u.id,
      username: u.username,
      name: u.profile?.name ?? null,
      avatarUrl: u.profile?.avatarUrl ?? null,
    }));
  }
}
