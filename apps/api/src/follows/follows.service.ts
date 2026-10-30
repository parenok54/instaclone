import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class FollowsService {
  constructor(private readonly prisma: PrismaService) {}

  async toggleFollow(followerId: string, followeeId: string) {
    if (followerId === followeeId) {
      throw new BadRequestException('You cannot follow yourself');
    }

    const targetUser = await this.prisma.user.findUnique({ where: { id: followeeId } });
    if (!targetUser) {
      throw new NotFoundException('User not found');
    }

    const existing = await this.prisma.follow.findUnique({
      where: {
        followerId_followeeId: {
          followerId,
          followeeId,
        },
      },
    });

    let following = false;
    if (existing) {
      await this.prisma.follow.delete({
        where: {
          followerId_followeeId: {
            followerId,
            followeeId,
          },
        },
      });
      following = false;
    } else {
      await this.prisma.follow.create({
        data: {
          followerId,
          followeeId,
        },
      });
      following = true;
    }

    const followersCount = await this.prisma.follow.count({ where: { followeeId } });
    return { following, followersCount };
  }

  async isFollowing(followerId?: string, followeeId?: string) {
    if (!followerId || !followeeId || followerId === followeeId) return false;
    const existing = await this.prisma.follow.findUnique({
      where: {
        followerId_followeeId: {
          followerId,
          followeeId,
        },
      },
    });
    return !!existing;
  }

  async getFollowers(userId: string) {
    const list = await this.prisma.follow.findMany({
      where: { followeeId: userId },
      include: {
        follower: {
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

    return list.map((f: any) => ({
      id: f.follower.id,
      username: f.follower.username,
      name: f.follower.profile?.name ?? null,
      avatarUrl: f.follower.profile?.avatarUrl ?? null,
      createdAt: f.createdAt,
    }));
  }

  async getFollowing(userId: string) {
    const list = await this.prisma.follow.findMany({
      where: { followerId: userId },
      include: {
        followee: {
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

    return list.map((f: any) => ({
      id: f.followee.id,
      username: f.followee.username,
      name: f.followee.profile?.name ?? null,
      avatarUrl: f.followee.profile?.avatarUrl ?? null,
      createdAt: f.createdAt,
    }));
  }
}
