import {
  BadRequestException,
  ConflictException,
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
import { CreateProductDto } from "./dto/create-product.dto";
import { CreateProductCategoryDto } from "./dto/create-product-category.dto";
import { ProductQueryDto } from "./dto/product-query.dto";
import { UpdateProductDto } from "./dto/update-product.dto";
import { SyncErpProductDto } from './dto/sync-erp-product.dto';
import { DomainEventBus } from "../../domain/common/events/domain-event.bus";

@Injectable()
export class ProductsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('IProductRepository')
    private readonly productRepository: IProductRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async erpSyncHealth(): Promise<{ ready: true; version: 1 }> {
    await Promise.all([
      this.prisma.product.findFirst({
        select: { id: true, sku: true },
      }),
      this.prisma.productCategoryOption.findFirst({ select: { id: true } }),
    ]);
    return { ready: true, version: 1 };
  }

  async syncErpProduct(id: string, dto: SyncErpProductDto) {
    const category = this.normalizeCategory(dto.category);
    const sku = dto.sku?.trim() || null;
    const data = {
      ...(dto.sku === undefined ? {} : { sku }),
      name: dto.name,
      description: dto.description,
      category,
      ...(dto.family === undefined ? {} : { family: dto.family }),
      price: new Prisma.Decimal(dto.price),
      wattage: dto.wattage,
      stock: dto.stock,
      ...(dto.imageUrl === undefined ? {} : { imageUrl: dto.imageUrl }),
      ...(dto.pdfUrl === undefined ? {} : { pdfUrl: dto.pdfUrl }),
      ...(dto.specs === undefined
        ? {}
        : { specs: dto.specs as unknown as Prisma.InputJsonValue }),
      isApproved: dto.isApproved,
    };

    try {
      return await this.prisma.$transaction(async (tx) => {
        await tx.productCategoryOption.upsert({
          where: { name: category },
          update: {},
          create: { name: category },
        });

        const identityMatches = await tx.product.findMany({
          where: {
            OR: [{ id }, ...(sku ? [{ sku }] : [])],
          },
          select: { id: true },
          take: 2,
        });

        if (identityMatches.length > 1) {
          throw new ConflictException(
            `Le produit ERP ${id} correspond à plusieurs produits du catalogue. Vérifiez les références avant la synchronisation.`,
          );
        }

        let existing = identityMatches[0] ?? null;
        if (!existing) {
          const legacyMatches = await tx.product.findMany({
            where: {
              name: { equals: dto.name, mode: "insensitive" },
              category,
              wattage: dto.wattage,
              sku: null,
            },
            select: { id: true },
            take: 2,
          });

          if (legacyMatches.length > 1) {
            throw new ConflictException(
              `Plusieurs produits historiques correspondent à « ${dto.name} ». Aucun doublon n’a été créé; vérifiez le catalogue.`,
            );
          }
          existing = legacyMatches[0] ?? null;
        }

        if (existing) {
          const product = await tx.product.update({
            where: { id: existing.id },
            data,
          });
          return { id, productId: product.id, sku: product.sku };
        }

        const product = await tx.product.create({
          data: {
            id,
            sku,
            name: dto.name,
            description: dto.description,
            category,
            family: dto.family ?? 'solar',
            price: new Prisma.Decimal(dto.price),
            wattage: dto.wattage,
            stock: dto.stock,
            imageUrl: dto.imageUrl ?? null,
            pdfUrl: dto.pdfUrl ?? null,
            specs: (dto.specs ?? []) as unknown as Prisma.InputJsonValue,
            isApproved: dto.isApproved,
          },
        });
        return { id, productId: product.id, sku: product.sku };
      });
    } catch (error) {
      if (
        !(error instanceof Prisma.PrismaClientKnownRequestError) ||
        error.code !== "P2002"
      ) {
        throw error;
      }

      // A concurrent ERP/manual save may claim the SKU after the transaction's
      // lookup. Reuse that unique row instead of creating a duplicate or
      // failing the whole catalog run.
      const productWithId = await this.prisma.product.findUnique({
        where: { id },
        select: { id: true, sku: true },
      });
      if (productWithId) {
        const product = await this.prisma.product.update({
          where: { id: productWithId.id },
          data,
        });
        return { id, productId: product.id, sku: product.sku };
      }

      if (sku) {
        const productWithSku = await this.prisma.product.findUnique({
          where: { sku },
          select: { id: true },
        });
        if (productWithSku) {
          const product = await this.prisma.product.update({
            where: { id: productWithSku.id },
            data,
          });
          return { id, productId: product.id, sku: product.sku };
        }
      }

      throw error;
    }
  }

  async findAll(
    query: ProductQueryDto = {},
  ): Promise<PaginatedResponse<Omit<Product, 'stock'>>> {
    const result = await this.findAllWithStock(query);
    return {
      ...result,
      data: result.data.map(({ stock: _stock, ...product }) => product),
    };
  }

  findAllForAdmin(query: ProductQueryDto = {}): Promise<PaginatedResponse<Product>> {
    return this.findAllWithStock(query);
  }

  private async findAllWithStock(
    query: ProductQueryDto,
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

  async findOne(id: string): Promise<Omit<Product, 'stock'> | null> {
    const product = await this.prisma.product.findFirst({
      where: { id, isApproved: true },
    });
    if (!product) return null;

    const { stock: _stock, ...publicProduct } = product;
    return publicProduct;
  }

  async create(dto: CreateProductDto) {
    const productId = crypto.randomUUID();
    const normalizedCategory = this.normalizeCategory(dto.category);
    const product = ProductEntity.create(
      productId,
      dto.name,
      dto.description,
      normalizedCategory,
      dto.price,
      dto.wattage,
      dto.stock,
      dto.imageUrl,
      dto.pdfUrl,
      dto.specs as Record<string, unknown>[],
    );

    await this.productRepository.save(product);
    await this.ensureCategoryExists(normalizedCategory);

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
    const normalizedCategory = dto.category
      ? this.normalizeCategory(dto.category)
      : undefined;

    product.updateDetails({
      name: dto.name,
      description: dto.description,
      category: normalizedCategory,
      price: typeof dto.price === "number" ? dto.price : undefined,
      wattage: dto.wattage,
      stock: dto.stock,
      imageUrl: dto.imageUrl,
      pdfUrl: dto.pdfUrl,
      specs: dto.specs ? (dto.specs as Record<string, unknown>[]) : undefined,
    });

    await this.productRepository.save(product);
    if (normalizedCategory) {
      await this.ensureCategoryExists(normalizedCategory);
    }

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

  async findCategories(): Promise<string[]> {
    const usedCategories = await this.prisma.product.findMany({
      distinct: ['category'],
      orderBy: { category: 'asc' },
      select: { category: true },
    });

    let savedCategories: Array<{ name: string }> = [];
    try {
      savedCategories = await this.prisma.productCategoryOption.findMany({
        orderBy: { name: 'asc' },
        select: { name: true },
      });
    } catch (error) {
      console.error('[ProductsService] Unable to load saved category options', error);
    }

    return Array.from(
      new Set(
        [...savedCategories.map((item) => item.name), ...usedCategories.map((item) => item.category)]
          .map((value) => value.trim())
          .filter(Boolean),
      ),
    ).sort((a, b) => a.localeCompare(b, 'fr'));
  }

  async createCategory(dto: CreateProductCategoryDto): Promise<{ name: string }> {
    const name = this.normalizeCategory(dto.name);
    await this.ensureCategoryExists(name);
    return { name };
  }

  async updateCategory(
    currentName: string,
    dto: CreateProductCategoryDto,
  ): Promise<{ name: string }> {
    const oldName = this.normalizeCategory(decodeURIComponent(currentName));
    const newName = this.normalizeCategory(dto.name);

    if (oldName === newName) {
      await this.ensureCategoryExists(newName);
      return { name: newName };
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.productCategoryOption.upsert({
        where: { name: newName },
        update: {},
        create: { name: newName },
      });

      await tx.product.updateMany({
        where: { category: oldName },
        data: { category: newName },
      });

      await tx.productCategoryOption.deleteMany({
        where: { name: oldName },
      });
    });

    return { name: newName };
  }

  async deleteCategory(nameParam: string): Promise<{ success: true }> {
    const name = this.normalizeCategory(decodeURIComponent(nameParam));
    const usedProducts = await this.prisma.product.count({
      where: { category: name },
    });

    if (usedProducts > 0) {
      throw new BadRequestException(
        'Cette categorie est utilisee par des produits. Modifiez ces produits avant de la supprimer.',
      );
    }

    await this.prisma.productCategoryOption.deleteMany({
      where: { name },
    });

    return { success: true };
  }

  async getLowStockAlerts(threshold = 5) {
    const products = await this.prisma.product.findMany({
      where: { stock: { lte: threshold } },
      orderBy: [{ stock: 'asc' }, { updatedAt: 'desc' }],
      take: 20,
    });

    return products.map((product) => ({
      id: product.id,
      name: product.name,
      stock: product.stock,
      level: product.stock === 0 ? 'critical' : 'warning',
    }));
  }

  private buildPublicProductsWhere(
    query: ProductQueryDto,
  ): Prisma.ProductWhereInput {
    return {
      isApproved: true,
      ...(query.search ? {
        name: { contains: query.search, mode: Prisma.QueryMode.insensitive }
      } : {}),
      category: query.category ? this.normalizeCategory(query.category) : undefined,
      family: query.family,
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

  private normalizeCategory(category: string): string {
    const normalized = category.trim();
    if (!normalized) {
      throw new BadRequestException('Category is required');
    }
    return normalized;
  }

  private async ensureCategoryExists(name: string): Promise<void> {
    await this.prisma.productCategoryOption.upsert({
      where: { name },
      update: {},
      create: { name },
    });
  }
}
