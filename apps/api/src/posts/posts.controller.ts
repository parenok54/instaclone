import { Body, Controller, Delete, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { PostsService } from './posts.service';
import { CreatePostDto } from './dto/create-post.dto';
import { PaginationDto } from './dto/pagination.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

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

  @UseGuards(OptionalJwtAuthGuard)
  @Get('posts/feed')
  async feed(@Req() req: any, @Query() query: PaginationDto) {
    const currentUserId = req.user?.userId || req.user?.sub || req.user?.id;
    const { items, nextCursor } = await this.posts.getFeed({
      cursor: query.cursor,
      limit: query.limit,
      currentUserId,
    });
    return { items, nextCursor };
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('users/:userId/posts')
  async byUser(@Req() req: any, @Param('userId') userId: string, @Query() query: PaginationDto) {
    const currentUserId = req.user?.userId || req.user?.sub || req.user?.id;
    const { items, nextCursor } = await this.posts.getByUser(userId, {
      cursor: query.cursor,
      limit: query.limit,
      currentUserId,
    });
    return { items, nextCursor };
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get('posts/:id')
  async getById(@Req() req: any, @Param('id') id: string) {
    const currentUserId = req.user?.userId || req.user?.sub || req.user?.id;
    const post = await this.posts.getById(id, currentUserId);
    return { post };
  }

  @UseGuards(JwtAuthGuard)
  @Delete('posts/:id')
  async delete(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.userId || req.user?.sub || req.user?.id;
    return this.posts.delete(userId, id);
  }
}
