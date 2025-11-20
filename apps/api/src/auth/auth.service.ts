import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService, SafeUser } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
  ) {}

  async register(email: string, username: string, password: string) {
    const user = await this.users.createUser(email, username, password);
    const accessToken = await this.signToken(user);
    return { user, accessToken };
  }

  async login(email: string, password: string) {
    const user = await this.users.validateUser(email, password);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const accessToken = await this.signToken(user);
    return { user, accessToken };
  }

  async signToken(user: SafeUser) {
    const payload = { sub: user.id, email: user.email, username: user.username };
    return this.jwt.signAsync(payload);
  }
}
