import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { ConflictAppException, UnauthorizedAppException } from '../common/exceptions/app.exception';
import { AuthUser, JwtPayload } from '../common/types/auth-user.type';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
  refreshExpiresAt: Date;
}

export interface AuthResult {
  user: AuthUser;
  tokens: TokenPair;
}

const BCRYPT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  private getRefreshDays(): number {
    const raw = this.config.get<string>('REFRESH_DAYS') ?? '7';
    const parsed = Number(raw);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 7;
  }

  private signAccessToken(user: AuthUser): string {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return this.jwtService.sign(payload, {
      secret: this.config.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: '15m',
    });
  }

  private async issueTokens(user: AuthUser): Promise<TokenPair> {
    const accessToken = this.signAccessToken(user);
    const refreshToken = randomBytes(32).toString('hex');
    const refreshExpiresAt = new Date(Date.now() + this.getRefreshDays() * 24 * 60 * 60 * 1000);

    await this.prisma.refreshToken.create({
      data: {
        tokenHash: this.hashToken(refreshToken),
        userId: user.id,
        expiresAt: refreshExpiresAt,
      },
    });

    return { accessToken, refreshToken, refreshExpiresAt };
  }

  async register(dto: RegisterDto): Promise<AuthResult> {
    const email = dto.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictAppException('EMAIL_EXISTS', 'Email already exists');
    }

    const password = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    const user = await this.prisma.user.create({
      data: { email, password, name: dto.name },
      select: { id: true, email: true, name: true },
    });

    const tokens = await this.issueTokens(user);
    return { user, tokens };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const email = dto.email.toLowerCase();
    const user = await this.prisma.user.findFirst({ where: { email } });
    if (!user) {
      throw new UnauthorizedAppException('INVALID_CREDENTIALS', 'Invalid email or password');
    }
    if (user.deletedAt) {
      throw new UnauthorizedAppException('USER_INACTIVE', 'This account is inactive');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.password);
    if (!passwordMatches) {
      throw new UnauthorizedAppException('INVALID_CREDENTIALS', 'Invalid email or password');
    }

    const authUser: AuthUser = { id: user.id, email: user.email, name: user.name };
    const tokens = await this.issueTokens(authUser);
    return { user: authUser, tokens };
  }

  async refresh(rawToken: string | undefined): Promise<AuthResult> {
    if (!rawToken) {
      throw new UnauthorizedAppException('REFRESH_INVALID', 'Missing refresh token');
    }

    const tokenHash = this.hashToken(rawToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored || stored.revokedAt || stored.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedAppException('REFRESH_INVALID', 'Invalid or expired refresh token');
    }

    const user = await this.prisma.user.findFirst({ where: { id: stored.userId } });
    if (!user || user.deletedAt) {
      throw new UnauthorizedAppException('USER_INACTIVE', 'This account is inactive');
    }

    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    const authUser: AuthUser = { id: user.id, email: user.email, name: user.name };
    const tokens = await this.issueTokens(authUser);
    return { user: authUser, tokens };
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (!rawToken) {
      return;
    }
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (stored && !stored.revokedAt) {
      await this.prisma.refreshToken.update({
        where: { id: stored.id },
        data: { revokedAt: new Date() },
      });
    }
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: { id: true, email: true, name: true },
    });
    if (!user) {
      throw new UnauthorizedAppException('USER_INACTIVE', 'This account is inactive');
    }
    return user;
  }
}
