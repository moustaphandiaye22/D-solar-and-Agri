import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import * as crypto from 'crypto';
import { IUserRepository } from '../../domain/users/repositories/user.repository.interface';
import { UserEntity } from '../../domain/users/entities/user.entity';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PasswordHasherService } from '../../shared/services/password-hasher.service';
import { UserRole } from '../../shared/enums/user-role.enum';
import { CreateUserDto } from './dto/create-user.dto';
import { AddressItemDto } from './dto/update-addresses.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordHasher: PasswordHasherService,
    @Inject('IUserRepository')
    private readonly userRepository: IUserRepository,
  ) {}

  async create(dto: CreateUserDto) {
    const existingUser = await this.userRepository.findByEmail(dto.email);
    if (existingUser) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    
    // Domain modeling
    const userId = crypto.randomUUID();
    const user = UserEntity.create(
      userId,
      dto.firstName,
      dto.lastName,
      dto.email,
      passwordHash,
      dto.role ?? UserRole.CLIENT,
      dto.country ?? 'Senegal',
      dto.phone
    );

    await this.userRepository.save(user);

    const created = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!created) throw new Error('Failed to create user');
    return created;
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
        totalPages: Math.ceil(total / pageSize) || 1,
      },
    };
  }

  async adminUpdateUser(
    id: string,
    dto: AdminUpdateUserDto,
    actorId: string,
  ) {
    const target = await this.prisma.user.findUnique({ where: { id } });
    if (!target) {
      throw new NotFoundException('User not found');
    }

    if (id === actorId) {
      if (dto.role && dto.role !== UserRole.ADMIN) {
        throw new BadRequestException(
          'Un administrateur ne peut pas retirer son propre rôle admin.',
        );
      }
      if (dto.isActive === false) {
        throw new BadRequestException(
          'Un administrateur ne peut pas désactiver son propre compte.',
        );
      }
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        role: dto.role,
        isActive: dto.isActive,
      },
      select: this.baseUserSelect(),
    });

    return this.sanitize(updated);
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
    const user = await this.getUserOrThrow(id);

    // Apply domain rules
    user.updateProfile({
      firstName: dto.firstName,
      lastName: dto.lastName,
      country: dto.country,
      phone: dto.phone,
    });

    await this.userRepository.save(user);

    const updated = await this.prisma.user.findUnique({
      where: { id },
      select: this.baseUserSelect(),
    });
    if (!updated) throw new Error('Failed to update user profile');
    return updated;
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
    addresses: Prisma.JsonValue;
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
      addresses: Array.isArray(user.addresses) ? user.addresses : [],
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  private async getUserOrThrow(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findById(id);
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
      addresses: true,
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

  async updateAddresses(id: string, addresses: AddressItemDto[]) {
    const normalized = addresses.map((address, index) => ({
      id: crypto.randomUUID(),
      label: address.label.trim(),
      line1: address.line1.trim(),
      line2: address.line2?.trim() ?? '',
      city: address.city?.trim() ?? '',
      region: address.region?.trim() ?? '',
      country: address.country?.trim() ?? 'Senegal',
      phone: address.phone?.trim() ?? '',
      isDefault:
        address.isDefault === true ||
        (index === 0 && !addresses.some((item) => item.isDefault)),
    }));

    const updated = await this.prisma.user.update({
      where: { id },
      data: {
        addresses: normalized as unknown as Prisma.InputJsonValue,
      },
      select: this.baseUserSelect(),
    });

    return this.sanitize(updated);
  }
}
