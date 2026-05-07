import { Injectable, UnauthorizedException } from "@nestjs/common";
import * as crypto from 'crypto';
import { PasswordHasherService } from "../../shared/services/password-hasher.service";
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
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
    private readonly prisma: PrismaService,
    private readonly usersService: UsersService,
    private readonly tokenService: TokenService,
    private readonly passwordHasher: PasswordHasherService,
    private readonly notificationsService: NotificationsService,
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
      throw new UnauthorizedException("Email ou mot de passe incorrect.");
    }
    this.assertUserIsActive(user);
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
      throw new UnauthorizedException("La session a expiré. Veuillez vous reconnecter.");
    }
  }

  async logout(
    userId: string,
    refreshToken: string,
  ): Promise<{ success: true }> {
    const user = await this.usersService.findWithSecretsById(userId);
    if (!user?.refreshTokenHash) {
      throw new UnauthorizedException("La session est déjà fermée.");
    }

    const matches = await this.passwordHasher.verify(
      user.refreshTokenHash,
      refreshToken,
    );
    if (!matches) {
      throw new UnauthorizedException("Session invalide.");
    }

    await this.usersService.updateRefreshTokenHash(userId, null);
    return { success: true };
  }

  async requestPasswordReset(email: string): Promise<{ success: true }> {
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      return { success: true };
    }

    const token = crypto.randomBytes(24).toString('hex');
    const expiresAt = new Date(Date.now() + 1000 * 60 * 30);

    await this.prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt,
      },
    });

    await this.notificationsService.notify({
      type: 'auth.password_reset.customer',
      channel: 'email',
      recipient: user.email,
      subject: 'Réinitialisation du mot de passe',
      message: `Votre lien de réinitialisation est prêt. Jeton: ${token}. Utilisez-le dans l'écran de réinitialisation avant ${expiresAt.toISOString()}.`,
      customerId: user.id,
      metadata: { resetToken: token },
    });

    return { success: true };
  }

  async resetPassword(
    token: string,
    password: string,
  ): Promise<{ success: true }> {
    const resetToken = await this.prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetToken || resetToken.usedAt || resetToken.expiresAt < new Date()) {
      throw new UnauthorizedException(
        'Le lien de réinitialisation est invalide ou expiré.',
      );
    }

    const passwordHash = await this.passwordHasher.hash(password);

    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash, refreshTokenHash: null },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      }),
    ]);

    await this.notificationsService.notify({
      type: 'auth.password_reset.confirmed',
      channel: 'email',
      recipient: resetToken.user.email,
      subject: 'Mot de passe mis à jour',
      message: 'Votre mot de passe a bien été mis à jour. Vous pouvez maintenant vous reconnecter.',
      customerId: resetToken.userId,
    });

    return { success: true };
  }

  private async issueSessionForUser(user: {
    id: string;
    email: string;
    role: string;
    isActive?: boolean;
    firstName?: string;
    lastName?: string;
    country?: string;
    phone?: string | null;
  }): Promise<AuthResponse> {
    this.assertUserIsActive(user);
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
      throw new UnauthorizedException("Email ou mot de passe incorrect.");
    }
    const isValid = await this.passwordHasher.verify(passwordHash, password);
    if (!isValid) {
      throw new UnauthorizedException("Email ou mot de passe incorrect.");
    }
  }

  private assertUserIsActive(user: { isActive?: boolean }): void {
    if (user.isActive === false) {
      throw new UnauthorizedException('Ce compte est désactivé.');
    }
  }

  private async loadUserForRefresh(userId: string) {
    const user = await this.usersService.findWithSecretsById(userId);
    if (!user) {
      throw new UnauthorizedException("Cet utilisateur n'existe plus.");
    }
    return user;
  }

  private async assertStoredRefreshTokenMatches(
    refreshTokenHash: string | null | undefined,
    refreshToken: string,
  ): Promise<void> {
    if (!refreshTokenHash) {
      throw new UnauthorizedException("La session a été révoquée.");
    }
    const matches = await this.passwordHasher.verify(
      refreshTokenHash,
      refreshToken,
    );
    if (!matches) {
      throw new UnauthorizedException("Session invalide.");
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
