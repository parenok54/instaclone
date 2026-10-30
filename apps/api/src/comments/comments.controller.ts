import { Body, Controller, Delete, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';

@Controller()
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('posts/:postId/comments')
  async create(
    @Req() req: any,
    @Param('postId') postId: string,
    @Body() body: CreateCommentDto,
  ) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    return this.commentsService.create(userId, postId, body.text);
  }

  @Get('posts/:postId/comments')
  async getByPost(@Param('postId') postId: string) {
    return this.commentsService.getByPost(postId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('comments/:id')
  async delete(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    return this.commentsService.delete(userId, id);
  }
}
