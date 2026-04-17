import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IVendorRepository } from '../../domain/vendors/repositories';
import { VendorEntity } from '../../domain/vendors/entities';

@Injectable()
export class PrismaVendorRepository implements IVendorRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<VendorEntity | null> {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id },
      include: { owner: true },
    });
    if (!vendor) return null;
    return this.toEntity(vendor);
  }

  async findAll(): Promise<VendorEntity[]> {
    const vendors = await this.prisma.vendor.findMany({
      include: { owner: true },
      orderBy: { storeName: 'asc' },
    });
    return vendors.map((v) => this.toEntity(v));
  }

  async save(entity: VendorEntity): Promise<VendorEntity> {
    const data = {
      storeName: entity.storeName,
      description: entity.description,
      city: entity.city,
      isVerified: entity.isVerified,
      ownerId: entity.ownerId,
    };
    
    const vendor = await this.prisma.vendor.upsert({
      where: { id: entity.id },
      update: {
        storeName: entity.storeName,
        description: entity.description,
        city: entity.city,
        isVerified: entity.isVerified,
      },
      create: {
        id: entity.id,
        ...data,
      },
      include: { owner: true },
    });
    return this.toEntity(vendor);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.vendor.delete({ where: { id } });
  }

  async findByOwnerId(ownerId: string): Promise<VendorEntity | null> {
    const vendor = await this.prisma.vendor.findFirst({
      where: { ownerId },
      include: { owner: true },
    });
    if (!vendor) return null;
    return this.toEntity(vendor);
  }

  async findByOwnerIdWithProducts(ownerId: string): Promise<VendorEntity | null> {
    const vendor = await this.prisma.vendor.findFirst({
      where: { ownerId },
      include: { owner: true, products: true },
    });
    if (!vendor) return null;
    return this.toEntity(vendor);
  }

  async findByIdWithOwnerAndProducts(id: string): Promise<VendorEntity | null> {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id },
      include: { owner: true, products: true },
    });
    if (!vendor) return null;
    return this.toEntity(vendor);
  }

  async findAllWithOwnerPaginated(
    page: number,
    pageSize: number,
  ): Promise<{ data: VendorEntity[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.vendor.findMany({
        skip,
        take: pageSize,
        include: { owner: true },
        orderBy: { storeName: 'asc' },
      }),
      this.prisma.vendor.count(),
    ]);
    return { data: data.map((v) => this.toEntity(v)), total };
  }

  private toEntity(raw: any): VendorEntity {
    return new VendorEntity({
      id: raw.id,
      storeName: raw.storeName,
      description: raw.description,
      city: raw.city,
      isVerified: raw.isVerified,
      ownerId: raw.ownerId,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
