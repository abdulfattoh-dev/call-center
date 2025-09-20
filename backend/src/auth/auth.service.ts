import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(private readonly usersService: UsersService, private readonly jwtService: JwtService) {}

  async register(params: { email: string; password: string; role: 'admin' | 'seller' }) {
    const existing = await this.usersService.findByEmail(params.email);
    if (existing) {
      throw new BadRequestException('Email already in use');
    }
    const passwordHash = await bcrypt.hash(params.password, 10);
    const user = await this.usersService.createUser({ email: params.email, passwordHash, role: params.role });
    const accessToken = await this.jwtService.signAsync({ sub: user.id, role: user.role, email: user.email });
    return { 
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  }

  async login(params: { email: string; password: string }) {
    const user = await this.usersService.findByEmail(params.email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    const ok = await bcrypt.compare(params.password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');
    
    const payload = { sub: user.id, role: user.role, email: user.email };
    const accessToken = await this.jwtService.signAsync(payload);
    
    return { 
      accessToken, 
      user: {
        id: user.id,
        email: user.email,
        role: user.role
      }
    };
  }
}

