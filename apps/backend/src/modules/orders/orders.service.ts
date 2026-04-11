import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginatedResponse } from '../../shared/pagination/paginated-response';
import { CreateOrderDto, OrderItemDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { UserRole } from '../../shared/enums/user-role.enum';

type OrderItemSnapshot = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResponse<Prisma.OrderGetPayload<{ include: { customer: true } }>>> {
    const skip = (page - 1) * pageSize;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        skip,
        take: pageSize,
        include: { customer: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count(),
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

  async findMine(
    userId: string,
    page = 1,
    pageSize = 20,
  ): Promise<PaginatedResponse<Prisma.OrderGetPayload<{ include: { customer: true } }>>> {
    const skip = (page - 1) * pageSize;
    const where = { customerId: userId };
    const [data, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        skip,
        take: pageSize,
        include: { customer: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.order.count({ where }),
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

  async findOne(id: string): Promise<Prisma.OrderGetPayload<{ include: { customer: true } }>> {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { customer: true },
    });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async create(userId: string, dto: CreateOrderDto) {
    const customer = await this.getCustomerOrThrow(userId);
    const items = await this.validateAndBuildOrderItems(dto.items);
    const totalAmount = this.calculateTotalAmount(items);

    return this.prisma.$transaction(async (tx) => {
      await this.decrementStock(tx, items);

      return tx.order.create({
        data: {
          customerId: customer.id,
          items: items as Prisma.InputJsonValue,
          totalAmount,
          paymentMethod: dto.paymentMethod,
          shippingAddress: dto.shippingAddress,
        },
        include: { customer: true },
      });
    });
  }

  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    actor: AuthenticatedUser,
  ): Promise<Prisma.OrderGetPayload<{ include: { customer: true } }>> {
    this.assertAdmin(actor);
    await this.getOrderOrThrow(id);

    const paymentStatus = this.derivePaymentStatus(dto.status);

    return this.prisma.order.update({
      where: { id },
      data: {
        status: dto.status,
        ...(paymentStatus && { paymentStatus }),
      },
      include: { customer: true },
    });
  }

  private async getCustomerOrThrow(userId: string) {
    const customer = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
    return customer;
  }

  private async validateAndBuildOrderItems(
    items: OrderItemDto[],
  ): Promise<OrderItemSnapshot[]> {
    const productIds = items.map((item) => item.productId);
    this.assertNoDuplicateProductIds(productIds);

    const products = await this.prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    return items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }
      this.assertProductCanBeOrdered(product, item.quantity);

      return {
        productId: product.id,
        name: product.name,
        quantity: item.quantity,
        unitPrice: Number(product.price),
      };
    });
  }

  private assertNoDuplicateProductIds(productIds: string[]): void {
    if (new Set(productIds).size !== productIds.length) {
      throw new BadRequestException('Duplicate products are not allowed');
    }
  }

  private assertProductCanBeOrdered(
    product: { isApproved: boolean; stock: number; name: string; id: string },
    quantity: number,
  ): void {
    if (!product.isApproved) {
      throw new ForbiddenException(`Product ${product.id} is not approved`);
    }
    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for product ${product.name}`,
      );
    }
  }

  private calculateTotalAmount(items: OrderItemSnapshot[]): number {
    return items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
  }

  private async decrementStock(
    tx: Prisma.TransactionClient,
    items: OrderItemSnapshot[],
  ): Promise<void> {
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }
  }

  private async getOrderOrThrow(id: string) {
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  private assertAdmin(actor: AuthenticatedUser): void {
    if (actor.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can update order status');
    }
  }

  private derivePaymentStatus(orderStatus: string): string | null {
    if (orderStatus === 'paid') {
      return 'paid';
    }
    if (orderStatus === 'cancelled') {
      return 'cancelled';
    }
    return null;
  }
}
