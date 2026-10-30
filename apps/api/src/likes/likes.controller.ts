import { Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LikesService } from './likes.service';

@Controller('posts/:postId/likes')
export class LikesController {
  constructor(private readonly likesService: LikesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async toggleLike(@Req() req: any, @Param('postId') postId: string) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    return this.likesService.toggleLike(userId, postId);
  }

  @Get()
  async getLikes(@Param('postId') postId: string) {
    return this.likesService.getLikes(postId);
  }
}
