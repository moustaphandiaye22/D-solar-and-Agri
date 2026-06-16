import { Injectable } from "@nestjs/common";
import { OrderStatus as PrismaOrderStatus, Prisma, Product, User } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { IOrderRepository } from "../../domain/orders/repositories";
import { OrderEntity, OrderItem } from "../../domain/orders/entities";
import { CreateOrderDto } from "../../modules/orders/dto/create-order.dto";

type OrderWithCustomer = Prisma.OrderGetPayload<{
  include: { customer: true };
}>;

type OrderItemsJson = Prisma.InputJsonValue;

@Injectable()
export class PrismaOrderRepository implements IOrderRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<OrderEntity | null> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { customer: true },
    });
    if (!order) return null;

    return this.toEntity(order);
  }

  async findAll(): Promise<OrderEntity[]> {
    const orders = await this.prisma.order.findMany({
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
    return orders.map((o) => this.toEntity(o));
  }

  async save(entity: OrderEntity): Promise<OrderEntity> {
    const data = {
      customerId: entity.customerId,
      items: entity.items as unknown as OrderItemsJson,
      totalAmount: entity.totalAmount,
      status: entity.status as PrismaOrderStatus,
      paymentMethod: entity.paymentMethod,
      paymentStatus: entity.paymentStatus,
      shippingAddress: entity.shippingAddress,
    };

    const order = await this.prisma.order.upsert({
      where: { id: entity.id },
      update: {
        status: entity.status as PrismaOrderStatus,
        paymentStatus: entity.paymentStatus,
      },
      create: {
        id: entity.id,
        ...data,
      },
      include: { customer: true },
    });
    return this.toEntity(order);
  }

  async delete(id: string): Promise<void> {
    await this.prisma.order.delete({ where: { id } });
  }

  async createFromDto(
    dto: CreateOrderDto,
    customerId: string,
  ): Promise<OrderEntity> {
    // Calculate total from items (we need to fetch products for prices)
    const order = await this.prisma.order.create({
      data: {
        customerId,
        items: [] as unknown as OrderItemsJson,
        totalAmount: 0,
        paymentMethod: dto.paymentMethod,
        shippingAddress: dto.shippingAddress,
      },
      include: { customer: true },
    });
    return this.toEntity(order);
  }

  async findByCustomerId(customerId: string): Promise<OrderEntity[]> {
    const orders = await this.prisma.order.findMany({
      where: { customerId },
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
    return orders.map((o) => this.toEntity(o));
  }

  async findAllPaginated(
    page: number,
    pageSize: number,
  ): Promise<{ data: OrderEntity[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        skip,
        take: pageSize,
        include: { customer: true },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.order.count(),
    ]);
    return { data: data.map((o) => this.toEntity(o)), total };
  }

  async findByCustomerIdPaginated(
    customerId: string,
    page: number,
    pageSize: number,
  ): Promise<{ data: OrderEntity[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const where = { customerId };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take: pageSize,
        include: { customer: true },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.order.count({ where }),
    ]);
    return { data: data.map((o) => this.toEntity(o)), total };
  }

  async findRawAllPaginated(page: number, pageSize: number): Promise<{ data: OrderWithCustomer[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        skip,take: pageSize,include: { customer: true },orderBy: { createdAt: "desc" },
      }),
      this.prisma.order.count(),
    ]);
    return { data, total };
  }

  async findRawByCustomerIdPaginated(customerId: string, page: number, pageSize: number): Promise<{ data: OrderWithCustomer[]; total: number }> {
    const skip = (page - 1) * pageSize;
    const where = { customerId };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,skip,take: pageSize,include: { customer: true },orderBy: { createdAt: "desc" },
      }),
      this.prisma.order.count({ where }),
    ]);
    return { data, total };
  }

  async findRawById(id: string): Promise<OrderWithCustomer | null> {
    return this.prisma.order.findUnique({ where: { id }, include: { customer: true } });
  }

  async getAdminSummary(): Promise<{
    revenue: number;
    paidOrders: number;
    totalOrders: number;
    statusCounts: Record<string, number>;
  }> {
    try {
      const [aggregate, paidOrders, totalOrders, groupedStatuses] = await this.prisma.$transaction([
        this.prisma.order.aggregate({
          where: { paymentStatus: 'paid' },
          _sum: { totalAmount: true },
        }),
        this.prisma.order.count({
          where: { paymentStatus: 'paid' },
        }),
        this.prisma.order.count(),
        this.prisma.order.groupBy({
          by: ['status'],
          orderBy: { status: 'asc' },
          _count: { status: true },
        }),
      ]);

      return {
        revenue: Number(aggregate._sum.totalAmount ?? 0),
        paidOrders,
        totalOrders,
        statusCounts: groupedStatuses.reduce<Record<string, number>>((counts, item) => {
          counts[item.status] =
            (item._count as { status?: number } | undefined)?.status ?? 0;
          return counts;
        }, {}),
      };
    } catch (error) {
      console.error('[OrderRepository] Unable to load admin order summary', error);
      return {
        revenue: 0,
        paidOrders: 0,
        totalOrders: 0,
        statusCounts: {},
      };
    }
  }
  
  async findProductsByIds(productIds: string[]): Promise<Product[]> {
    return this.prisma.product.findMany({ where: { id: { in: productIds } } });
  }

  async findCustomerById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async saveOrderTransaction(order: OrderEntity, items: OrderItem[]): Promise<OrderWithCustomer> {
    return this.prisma.$transaction(async (tx) => {
      // decrement stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // create order
      return tx.order.create({
        data: {
          id: order.id,
          customerId: order.customerId,
          items: order.items as unknown as OrderItemsJson,
          totalAmount: order.totalAmount,
          status: order.status as PrismaOrderStatus,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          shippingAddress: order.shippingAddress,
        },
        include: { customer: true },
      });
    });
  }

  async decrementStockForItems(items: OrderItem[]): Promise<void> {
    for (const item of items) {
      await this.prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
  }

  private toEntity(raw: OrderWithCustomer): OrderEntity {
    return new OrderEntity({
      id: raw.id,
      customerId: raw.customerId,
      items: raw.items as OrderItem[],
      totalAmount: Number(raw.totalAmount),
      status: raw.status,
      paymentMethod: raw.paymentMethod,
      paymentStatus: raw.paymentStatus,
      shippingAddress: raw.shippingAddress,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    });
  }
}
