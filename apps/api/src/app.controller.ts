import { Controller, Get } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';

@Controller()
export class AppController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('/')
  getRoot() {
    return { status: 'ok' };
  }

  @Get('/health/db')
  async getDbHealth() {
    await this.prisma.$queryRaw`SELECT 1`;
    return { db: 'ok' };
  }
}
