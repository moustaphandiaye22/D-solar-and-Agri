import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import * as crypto from 'crypto';
import { Prisma, Product, User, Vendor } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { IProductRepository } from "../../domain/products/repositories/product.repository.interface";
import { ProductEntity } from "../../domain/products/entities/product.entity";
import { PaginatedResponse } from "../../shared/pagination/paginated-response";
import { AuthenticatedUser } from "../../shared/interfaces/authenticated-user.interface";
import { UserRole } from "../../shared/enums/user-role.enum";
import { ProductCategory } from "./enums/product-category.enum";
import { CreateProductDto } from "./dto/create-product.dto";
import { ProductQueryDto } from "./dto/product-query.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { DomainEventBus } from "../../domain/common/events/domain-event.bus";

type ProductWithOwner = Product & {
  vendor: (Vendor & { owner: User }) | null;
};

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async findAll(
    query: ProductQueryDto = {},
  ): Promise<PaginatedResponse<Product>> {
    const where = this.buildPublicProductsWhere(query);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        include: { vendor: true },
        orderBy: { createdAt: "desc" },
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
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  findMine(ownerId: string) {
    return this.prisma.product.findMany({
      where: { vendor: { ownerId } },
      include: { vendor: { include: { owner: true } } },
      orderBy: { createdAt: "desc" },
    });
  }

  async create(dto: CreateProductDto, ownerId?: string) {
    const vendor = await this.getVendorContextOrThrow(ownerId);
    
    // Use Domain Entity to encapsulate creation logic and events
    const productId = crypto.randomUUID();
    const product = ProductEntity.create(
      productId,
      dto.name,
      dto.description,
      dto.category,
      dto.price,
      dto.wattage,
      dto.stock,
      vendor.id,
      dto.imageUrl,
      dto.specs as Record<string, unknown>[],
    );

    // Persist via repository
    await this.productRepository.save(product);

    // Publish domain events
    for (const event of product.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    product.markEventsAsCommitted();

    // Return via read model to maintain exact response shape
    return this.prisma.product.findUnique({
      where: { id: productId },
      include: { vendor: true },
    });
  }

  async update(id: string, dto: UpdateProductDto, actor: AuthenticatedUser) {
    await this.getManagedProductOrThrow(id, actor);
    
    const product = await this.productRepository.findById(id);
    if (!product) throw new NotFoundException('Product not found');

    product.updateDetails({
      name: dto.name,
      description: dto.description,
      category: dto.category as string | undefined, // Cast to match entity
      price: typeof dto.price === "number" ? dto.price : undefined,
      wattage: dto.wattage,
      stock: dto.stock,
      imageUrl: dto.imageUrl,
      specs: dto.specs ? (dto.specs as Record<string, unknown>[]) : undefined,
    });

    await this.productRepository.save(product);

    for (const event of product.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    product.markEventsAsCommitted();

    return this.prisma.product.findUnique({
      where: { id },
      include: { vendor: true },
    });
  }

  async remove(
    id: string,
    actor: AuthenticatedUser,
  ): Promise<{ success: true }> {
    await this.getManagedProductOrThrow(id, actor);
    await this.productRepository.delete(id);
    return { success: true };
  }

  async approve(id: string) {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundException("Product not found");
    }

    // Use domain behavior
    product.approve();
    
    await this.productRepository.save(product);

    for (const event of product.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    product.markEventsAsCommitted();

    return this.prisma.product.findUnique({
      where: { id },
      include: { vendor: true },
    });
  }

  private buildPublicProductsWhere(
    query: ProductQueryDto,
  ): Prisma.ProductWhereInput {
    return {
      isApproved: true,
      category: query.category as ProductCategory | undefined,
      wattage:
        typeof query.minWattage === "number"
          ? { gte: query.minWattage }
          : undefined,
      price:
        typeof query.maxPrice === "number"
          ? { lte: new Prisma.Decimal(query.maxPrice) }
          : undefined,
    };
  }

  private async getVendorContextOrThrow(ownerId?: string): Promise<Vendor> {
    if (!ownerId) {
      throw new ForbiddenException("Vendor context is required");
    }
    const vendor = await this.prisma.vendor.findFirst({
      where: { ownerId },
    });
    if (!vendor) {
      throw new NotFoundException("Vendor store not found");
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
      throw new NotFoundException("Product not found");
    }
    return product as ProductWithOwner;
  }

  private assertCanManageProduct(
    product: ProductWithOwner,
    actor: AuthenticatedUser,
  ): void {
    if (
      actor.role !== UserRole.ADMIN &&
      product.vendor?.owner.id !== actor.sub
    ) {
      throw new ForbiddenException("You cannot manage another vendor product");
    }
  }
}
