import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { FollowsService } from './follows.service';

@Controller('users/:userId')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('follow')
  async toggleFollow(@Req() req: any, @Param('userId') targetUserId: string) {
    const currentUserId = req.user?.userId || req.user?.sub || req.user?.id;
    return this.followsService.toggleFollow(currentUserId, targetUserId);
  }

  @Get('followers')
  async getFollowers(@Param('userId') userId: string) {
    return this.followsService.getFollowers(userId);
  }

  @Get('following')
  async getFollowing(@Param('userId') userId: string) {
    return this.followsService.getFollowing(userId);
  }
}
