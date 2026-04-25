import { Injectable } from '@nestjs/common';
import { UserRole as PrismaUserRole, type Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IUserRepository } from '../../domain/users/repositories';
import { UserEntity } from '../../domain/users/entities';

type UserRecord = Prisma.UserGetPayload<Record<string, never>>;

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) return null;
    return this.toEntity(user);
  }

  async findAll(): Promise<UserEntity[]> {
    const users = await this.prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
    return users.map((u) => this.toEntity(u));
  }

  async save(entity: UserEntity): Promise<UserEntity> {
    const data = {
      firstName: entity.firstName,
      lastName: entity.lastName,
      email: entity.email,
      passwordHash: entity.passwordHash ?? '', // Needs to be handled properly
      role: entity.role as PrismaUserRole,
      country: entity.country,
      phone: entity.phone,
      isActive: entity.isActive,
    };
    
    const user = await this.prisma.user.upsert({
      where: { id: entity.id },
      update: {
        firstName: entity.firstName,
        lastName: entity.lastName,
        country: entity.country,
        phone: entity.phone,
        isActive: entity.isActive,
      },
      create: {
        id: entity.id,
        ...data,
      },
    });
    return this.toEntity(user);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.user.delete({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) return null;
    return this.toEntity(user);
  }

  async findByEmailWithSecrets(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        passwordHash: true,
        refreshTokenHash: true,
        role: true,
        country: true,
        phone: true,
        addresses: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) return null;
    return this.toEntity(user);
  }

  async findByIdWithSecrets(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        passwordHash: true,
        refreshTokenHash: true,
        role: true,
        country: true,
        phone: true,
        addresses: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });
    if (!user) return null;
    return this.toEntity(user);
  }

  async updateRefreshTokenHash(id: string, hash: string | null): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { refreshTokenHash: hash },
    });
  }

  async findAllPaginated(
    page: number,
    pageSize: number,
  ): Promise<{ data: UserEntity[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({ skip, take: pageSize, orderBy: { createdAt: 'desc' } }),
      this.prisma.user.count(),
    ]);
    return { data: data.map((u) => this.toEntity(u)), total };
  }

  private toEntity(raw: UserRecord): UserEntity {
    return new UserEntity({
      id: raw.id,
      firstName: raw.firstName,
      lastName: raw.lastName,
      email: raw.email,
      passwordHash: raw.passwordHash,
      refreshTokenHash: raw.refreshTokenHash,
      role: raw.role,
      country: raw.country,
      phone: raw.phone,
      isActive: raw.isActive,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
