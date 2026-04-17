import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PasswordHasherService } from "../../shared/services/password-hasher.service";
import { UsersService } from "../users/users.service";
import { TokenService } from "./token.service";
import { LoginDto } from "./dto/login.dto";
import { RegisterDto } from "./dto/register.dto";
import {
  AuthPayload,
  AuthProfile,
  AuthResponse,
} from "./interfaces/auth-response.interface";
import { UserRole } from "../../shared/enums/user-role.enum";

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly tokenService: TokenService,
    private readonly passwordHasher: PasswordHasherService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const user = await this.usersService.create({
      ...dto,
      role: dto.role ?? UserRole.CLIENT,
    });
    return this.issueSessionForUser(user);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) {
      throw new UnauthorizedException("Invalid credentials");
    }
    await this.assertValidCredentials(user.passwordHash, dto.password);
    return this.issueSessionForUser(user);
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse> {
    try {
      const payload = await this.tokenService.verifyRefreshToken(refreshToken);
      const user = await this.loadUserForRefresh(payload.sub);
      await this.assertStoredRefreshTokenMatches(
        user.refreshTokenHash,
        refreshToken,
      );
      return this.issueSessionForUser(user);
    } catch {
      throw new UnauthorizedException("Invalid refresh token");
    }
  }

  async logout(
    userId: string,
    refreshToken: string,
  ): Promise<{ success: true }> {
    const user = await this.usersService.findWithSecretsById(userId);
    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException("Already logged out");
    }

    const matches = await this.passwordHasher.verify(
      user.refreshTokenHash,
      refreshToken,
    );
    if (!matches) {
      throw new UnauthorizedException("Invalid refresh token");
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
    phone?: string | null;
  }): Promise<AuthResponse> {
    const payload = this.buildAuthPayload(user);
    const profile = this.buildAuthProfile(user);

    const accessToken = this.tokenService.generateAccessToken(payload);
    const refreshToken = this.tokenService.generateRefreshToken(payload);

    await this.usersService.updateRefreshTokenHash(user.id, refreshToken);

    return {
      accessToken,
      refreshToken,
      user: { ...payload, ...profile },
    };
  }

  private async assertValidCredentials(
    passwordHash: string | undefined,
    password: string,
  ): Promise<void> {
    if (!passwordHash) {
      throw new UnauthorizedException("Invalid credentials");
    }
    const isValid = await this.passwordHasher.verify(passwordHash, password);
    if (!isValid) {
      throw new UnauthorizedException("Invalid credentials");
    }
  }

  private async loadUserForRefresh(userId: string) {
    const user = await this.usersService.findWithSecretsById(userId);
    if (!user) {
      throw new UnauthorizedException("User no longer exists");
    }
    return user;
  }

  private async assertStoredRefreshTokenMatches(
    refreshTokenHash: string | null | undefined,
    refreshToken: string,
  ): Promise<void> {
    if (!refreshTokenHash) {
      throw new UnauthorizedException("Refresh token revoked");
    }
    const matches = await this.passwordHasher.verify(
      refreshTokenHash,
      refreshToken,
    );
    if (!matches) {
      throw new UnauthorizedException("Invalid refresh token");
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

  private buildAuthProfile(user: {
    firstName?: string;
    lastName?: string;
    country?: string;
    phone?: string | null;
  }): AuthProfile {
    return {
      firstName: user.firstName,
      lastName: user.lastName,
      country: user.country,
      phone: user.phone,
    };
  }
}
