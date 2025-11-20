import { Body, Controller, Get, Patch, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProfilesService } from './profiles.service';

@Controller('profiles')
@UseGuards(JwtAuthGuard)
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @Get('me')
  async getMe(@Req() req: any) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    const profile = await this.profiles.getOrCreateMyProfile(userId);
    return { profile };
  }

  @Patch('me')
  async updateMe(
    @Req() req: any,
    @Body() body: { name?: string | null; bio?: string | null; avatarUrl?: string | null },
  ) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    const profile = await this.profiles.updateMyProfile(userId, {
      name: body?.name ?? null,
      bio: body?.bio ?? null,
      avatarUrl: body?.avatarUrl ?? null,
    });
    return { profile };
  }
}
