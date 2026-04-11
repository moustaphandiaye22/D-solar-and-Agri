import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, Product, User, Vendor } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginatedResponse } from '../../shared/pagination/paginated-response';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { CreateProductDto } from './dto/create-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { UpdateProductDto } from './dto/update-product.dto';

type ProductWithOwner = Product & {
  vendor: (Vendor & { owner: User }) | null;
};

@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: ProductQueryDto = {}): Promise<PaginatedResponse<Product>> {
    const where = this.buildPublicProductsWhere(query);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: { vendor: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: 1,
        pageSize: data.length,
      },
    };
  }

  findOne(id: string) {
    return this.prisma.product.findFirst({
      where: { id, isApproved: true },
      include: {
        vendor: true,
        reviews: {
          include: { author: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  }

  findMine(ownerId: string) {
    return this.prisma.product.findMany({
      where: { vendor: { ownerId } },
      include: { vendor: { include: { owner: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(dto: CreateProductDto, ownerId?: string) {
    const vendor = await this.getVendorContextOrThrow(ownerId);
    return this.prisma.product.create({
      data: {
        name: dto.name,
        description: dto.description,
        category: dto.category as any,
        price: new Prisma.Decimal(dto.price),
        wattage: dto.wattage,
        stock: dto.stock,
        imageUrl: dto.imageUrl,
        specs: (dto.specs ?? []) as Prisma.InputJsonValue,
        vendorId: vendor.id,
      },
      include: { vendor: true },
    });
  }

  async update(
    id: string,
    dto: UpdateProductDto,
    actor: AuthenticatedUser,
  ) {
    const product = await this.getManagedProductOrThrow(id, actor);
    return this.prisma.product.update({
      where: { id: product.id },
      data: {
        name: dto.name,
        description: dto.description,
        category: dto.category as any,
        price:
          typeof dto.price === 'number' ? new Prisma.Decimal(dto.price) : undefined,
        wattage: dto.wattage,
        stock: dto.stock,
        imageUrl: dto.imageUrl,
        specs: dto.specs ? (dto.specs as Prisma.InputJsonValue) : undefined,
      },
      include: { vendor: true },
    });
  }

  async remove(
    id: string,
    actor: AuthenticatedUser,
  ): Promise<{ success: true }> {
    const product = await this.getManagedProductOrThrow(id, actor);
    await this.prisma.product.delete({
      where: { id: product.id },
    });
    return { success: true };
  }

  async approve(id: string) {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return this.prisma.product.update({
      where: { id },
      data: { isApproved: true },
      include: { vendor: true },
    });
  }

  private buildPublicProductsWhere(
    query: ProductQueryDto,
  ): Prisma.ProductWhereInput {
    return {
      isApproved: true,
      category: query.category as any,
      wattage:
        typeof query.minWattage === 'number'
          ? { gte: query.minWattage }
          : undefined,
      price:
        typeof query.maxPrice === 'number'
          ? { lte: new Prisma.Decimal(query.maxPrice) }
          : undefined,
    };
  }

  private async getVendorContextOrThrow(ownerId?: string): Promise<Vendor> {
    if (!ownerId) {
      throw new ForbiddenException('Vendor context is required');
    }
    const vendor = await this.prisma.vendor.findFirst({
      where: { ownerId },
    });
    if (!vendor) {
      throw new NotFoundException('Vendor store not found');
    }
    return vendor;
  }

  private async getManagedProductOrThrow(
    id: string,
    actor: AuthenticatedUser,
  ): Promise<ProductWithOwner> {
    const product = await this.loadProductWithOwner(id);
    this.assertCanManageProduct(product, actor);
    return product;
  }

  private async loadProductWithOwner(id: string): Promise<ProductWithOwner> {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: { vendor: { include: { owner: true } } },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }
    return product as ProductWithOwner;
  }

  private assertCanManageProduct(
    product: ProductWithOwner,
    actor: AuthenticatedUser,
  ): void {
    if (actor.role !== 'admin' && product.vendor?.owner.id !== actor.sub) {
      throw new ForbiddenException('You cannot manage another vendor product');
    }
  }
}
