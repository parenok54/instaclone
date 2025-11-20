import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PaginationDto } from './dto/pagination.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('posts')
  async create(@Req() req: any, @Body() body: CreatePostDto) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    const post = await this.posts.create(userId, body);
    return { post };
  }

  @Get('posts/feed')
  async feed(@Query() query: PaginationDto) {
    const { items, nextCursor } = await this.posts.getFeed({ cursor: query.cursor, limit: query.limit });
    return { items, nextCursor };
  }

  @Get('users/:userId/posts')
  async byUser(@Param('userId') userId: string, @Query() query: PaginationDto) {
    const { items, nextCursor } = await this.posts.getByUser(userId, { cursor: query.cursor, limit: query.limit });
    return { items, nextCursor };
  }
}
