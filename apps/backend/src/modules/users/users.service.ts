import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PasswordHasherService } from '../../shared/services/password-hasher.service';
import { UserRole } from '../../shared/enums/user-role.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasherService,
  ) {}

  async create(dto: CreateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);

    return this.prisma.user.create({
      data: {
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email,
        passwordHash,
        role: dto.role ?? UserRole.CLIENT,
        country: dto.country ?? 'Senegal',
        phone: dto.phone,
      },
    });
  }

  async findAll(page = 1, pageSize = 20) {
    const skip = (page - 1) * pageSize;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        pageSize,
      },
    };
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: this.baseUserSelectWithSecrets(),
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: this.baseUserSelect(),
    });
  }

  async findWithSecretsById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: this.baseUserSelectWithSecrets(),
    });
  }

  async updateProfile(id: string, dto: UpdateProfileDto) {
    await this.getUserOrThrow(id);

    return this.prisma.user.update({
      where: { id },
      data: {
        ...(dto.firstName && { firstName: dto.firstName }),
        ...(dto.lastName && { lastName: dto.lastName }),
        ...(dto.country && { country: dto.country }),
        ...(dto.phone && { phone: dto.phone }),
      },
      select: this.baseUserSelect(),
    });
  }

  async updateRefreshTokenHash(
    id: string,
    refreshToken: string | null,
  ): Promise<void> {
    const refreshTokenHash = refreshToken
      ? await this.passwordHasher.hash(refreshToken)
      : null;

    await this.prisma.user.update({
      where: { id },
      data: { refreshTokenHash },
    });
  }

  sanitize(user: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    role: string;
    country: string | null;
    phone: string | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      country: user.country,
      phone: user.phone,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private async getUserOrThrow(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  private baseUserSelect() {
    return {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      country: true,
      phone: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    };
  }

  private baseUserSelectWithSecrets() {
    return {
      ...this.baseUserSelect(),
      passwordHash: true,
      refreshTokenHash: true,
    };
  }
}
