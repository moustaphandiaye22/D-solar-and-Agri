import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import * as crypto from 'crypto';
import { Prisma, Product } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { IProductRepository } from "../../domain/products/repositories/product.repository.interface";
import { ProductEntity } from "../../domain/products/entities/product.entity";
import { PaginatedResponse } from "../../shared/pagination/paginated-response";
import { ProductCategory } from "./enums/product-category.enum";
import { CreateProductDto } from "./dto/create-product.dto";
import { ProductQueryDto } from "./dto/product-query.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { DomainEventBus } from "../../domain/common/events/domain-event.bus";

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
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        pageSize: limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  findOne(id: string) {
    return this.prisma.product.findFirst({
      where: { id, isApproved: true },
      include: {
        reviews: {
          include: { author: true },
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  async create(dto: CreateProductDto) {
    const productId = crypto.randomUUID();
    const product = ProductEntity.create(
      productId,
      dto.name,
      dto.description,
      dto.category,
      dto.price,
      dto.wattage,
      dto.stock,
      dto.imageUrl,
      dto.pdfUrl,
      dto.specs as Record<string, unknown>[],
    );

    await this.productRepository.save(product);

    for (const event of product.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    product.markEventsAsCommitted();

    return this.prisma.product.findUnique({
      where: { id: productId },
    });
  }

  async update(id: string, dto: UpdateProductDto) {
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
      pdfUrl: dto.pdfUrl,
      specs: dto.specs ? (dto.specs as Record<string, unknown>[]) : undefined,
    });

    await this.productRepository.save(product);

    for (const event of product.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    product.markEventsAsCommitted();

    return this.prisma.product.findUnique({
      where: { id },
    });
  }

  async remove(id: string): Promise<{ success: true }> {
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
    });
  }

  private buildPublicProductsWhere(
    query: ProductQueryDto,
  ): Prisma.ProductWhereInput {
    return {
      isApproved: true,
      ...(query.search ? {
        name: { contains: query.search, mode: Prisma.QueryMode.insensitive }
      } : {}),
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
}
