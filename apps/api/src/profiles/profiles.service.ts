import { Injectable } from '@nestjs/common';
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

  async updateMyProfile(userId: string, data: { name?: string | null; bio?: string | null; avatarUrl?: string | null }): Promise<ProfileDTO> {
    const profile = await this.prisma.profile.upsert({
      where: { userId },
      update: {
        name: data.name ?? undefined,
        bio: data.bio ?? undefined,
        avatarUrl: data.avatarUrl ?? undefined,
      },
      create: { userId, name: data.name ?? null, bio: data.bio ?? null, avatarUrl: data.avatarUrl ?? null },
    });
    return profile as ProfileDTO;
  }
}
