import { Body, Controller, Get, Param, Patch, Query, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';
import { ProfilesService } from './profiles.service';

@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profiles: ProfilesService) {}

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMe(@Req() req: any) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    const profile = await this.profiles.getOrCreateMyProfile(userId);
    return { profile };
  }

  @UseGuards(JwtAuthGuard)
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

  @UseGuards(OptionalJwtAuthGuard)
  @Get('by-username/:username')
  async getByUsername(@Req() req: any, @Param('username') username: string) {
    const currentUserId = req.user?.userId || req.user?.sub || req.user?.id;
    const profile = await this.profiles.getByUsername(username, currentUserId);
    return { profile };
  }

  @Get('search')
  async search(@Query('q') query: string) {
    const results = await this.profiles.search(query || '');
    return { results };
  }
}
