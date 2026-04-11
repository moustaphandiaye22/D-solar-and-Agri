import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { User } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { UserRole } from '../../shared/enums/user-role.enum';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import {
  AuthPayload,
  AuthProfile,
  AuthResponse,
} from './interfaces/auth-response.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create({
      ...dto,
      role: dto.role ?? UserRole.CLIENT,
    });
    return this.issueSessionForUser(user);
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }
    await this.assertValidCredentials(user?.passwordHash, dto.password);
    return this.issueSessionForUser(user);
  }

  async refreshToken(refreshToken: string) {
    try {
      const payload = await this.verifyRefreshTokenSignature(refreshToken);
      const user = await this.loadUserForRefresh(payload.sub);
      await this.assertStoredRefreshTokenMatches(
        user.refreshTokenHash,
        refreshToken,
      );
      return this.issueSessionForUser(user);
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string) {
    const user = await this.usersService.findWithSecretsById(userId);
    if (!user?.refreshTokenHash) {
      throw new ForbiddenException('Already logged out');
    }

    const matches = await argon2.verify(user.refreshTokenHash, refreshToken);
    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.usersService.updateRefreshTokenHash(userId, null);
    return { success: true };
  }

  private async issueSessionForUser(user: {
    id: string;
    email: string;
    role: string;
    firstName?: string;
    lastName?: string;
    country?: string;
    phone?: string;
  }): Promise<AuthResponse> {
    const authResponse = this.buildAuthResponse(
      this.buildAuthPayload(user),
      this.buildAuthProfile(user),
    );
    await this.usersService.updateRefreshTokenHash(
      user.id,
      authResponse.refreshToken,
    );
    return authResponse;
  }

  private async assertValidCredentials(
    passwordHash: string | undefined,
    password: string,
  ): Promise<void> {
    if (!passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }
    const isValid = await argon2.verify(passwordHash, password);
    if (!isValid) {
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  private verifyRefreshTokenSignature(refreshToken: string): Promise<AuthPayload> {
    return this.jwtService.verifyAsync<AuthPayload>(refreshToken, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
    });
  }

  private async loadUserForRefresh(userId: string) {
    const user = await this.usersService.findWithSecretsById(userId);
    if (!user) {
      throw new UnauthorizedException('User no longer exists');
    }
    return user;
  }

  private async assertStoredRefreshTokenMatches(
    refreshTokenHash: string | null | undefined,
    refreshToken: string,
  ): Promise<void> {
    if (!refreshTokenHash) {
      throw new UnauthorizedException('Refresh token revoked');
    }
    const matches = await argon2.verify(refreshTokenHash, refreshToken);
    if (!matches) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  private buildAuthPayload(user: {
    id: string;
    email: string;
    role: string;
  }): AuthPayload {
    return {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
  }

  private buildAuthProfile(user: AuthProfile): AuthProfile {
    return {
      firstName: user.firstName,
      lastName: user.lastName,
      country: user.country,
      phone: user.phone,
    };
  }

  private buildAuthResponse(
    payload: AuthPayload,
    profile?: AuthProfile,
  ): AuthResponse {
    const accessToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      expiresIn: this.configService.get<string>('JWT_ACCESS_EXPIRES_IN'),
    });
    const refreshToken = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: this.configService.get<string>('JWT_REFRESH_EXPIRES_IN'),
    });

    return {
      accessToken,
      refreshToken,
      user: {
        ...payload,
        ...profile,
      },
    };
  }
}
