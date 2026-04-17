import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { IProductRepository } from '../../domain/products/repositories';
import { ProductEntity } from '../../domain/products/entities';

@Injectable()
export class PrismaProductRepository implements IProductRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { vendor: true },
    });
    if (!product) return null;
    return this.toEntity(product);
  }

  async findAll(): Promise<ProductEntity[]> {
    const products = await this.prisma.product.findMany({
      include: { vendor: true },
      orderBy: { createdAt: 'desc' },
    });
    return products.map((p) => this.toEntity(p));
  }

  async save(entity: ProductEntity): Promise<ProductEntity> {
    const data = {
      name: entity.name,
      description: entity.description,
      category: entity.category as any,
      price: new Prisma.Decimal(entity.price),
      wattage: entity.wattage,
      stock: entity.stock,
      imageUrl: entity.imageUrl,
      specs: entity.specs as unknown as Prisma.InputJsonValue,
      isApproved: entity.isApproved,
      vendorId: entity.vendorId,
    };

    const product = await this.prisma.product.upsert({
      where: { id: entity.id },
      update: data,
      create: {
        id: entity.id,
        ...data,
      },
      include: { vendor: true },
    });
    return this.toEntity(product);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.product.delete({ where: { id } });
  }

  async findApproved(id: string): Promise<ProductEntity | null> {
    const product = await this.prisma.product.findFirst({
      where: { id, isApproved: true },
      include: { vendor: true },
    });
    if (!product) return null;
    return this.toEntity(product);
  }

  async findAllApprovedPaginated(
    page: number,
    pageSize: number,
    filters?: { category?: string; minWattage?: number; maxPrice?: number },
  ): Promise<{ data: ProductEntity[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const where: Prisma.ProductWhereInput = {
      isApproved: true,
      category: filters?.category as any,
      wattage: filters?.minWattage ? { gte: filters.minWattage } : undefined,
      price: filters?.maxPrice ? { lte: new Prisma.Decimal(filters.maxPrice) } : undefined,
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        skip,
        take: pageSize,
        include: { vendor: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return { data: data.map((p) => this.toEntity(p)), total };
  }

  async findByVendorId(vendorId: string): Promise<ProductEntity[]> {
    const products = await this.prisma.product.findMany({
      where: { vendorId },
      include: { vendor: true },
      orderBy: { createdAt: 'desc' },
    });
    return products.map((p) => this.toEntity(p));
  }

  async updateStock(productId: string, quantityChange: number): Promise<void> {
    await this.prisma.product.update({
      where: { id: productId },
      data: { stock: { increment: quantityChange } },
    });
  }

  private toEntity(raw: any): ProductEntity {
    return new ProductEntity({
      id: raw.id,
      name: raw.name,
      description: raw.description,
      category: raw.category,
      price: Number(raw.price),
      wattage: raw.wattage,
      stock: raw.stock,
      imageUrl: raw.imageUrl,
      specs: raw.specs as Record<string, unknown>[],
      isApproved: raw.isApproved,
      vendorId: raw.vendorId,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
