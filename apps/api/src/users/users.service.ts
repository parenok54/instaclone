import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

export type SafeUser = {
  id: string;
  email: string;
  username: string;
  createdAt: Date;
};

function toSafeUser(u: any): SafeUser {
  return { id: u.id, email: u.email, username: u.username, createdAt: u.createdAt };
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async createUser(email: string, username: string, password: string): Promise<SafeUser> {
    const existing = await this.prisma.user.findFirst({ where: { OR: [{ email }, { username }] } });
    if (existing) throw new Error('User with email or username already exists');
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await this.prisma.user.create({
      data: { email, username, passwordHash },
    });
    return toSafeUser(user);
  }

  async validateUser(email: string, password: string): Promise<SafeUser | null> {
    const user = await this.findByEmail(email);
    if (!user) return null;
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return null;
    return toSafeUser(user);
  }
}
