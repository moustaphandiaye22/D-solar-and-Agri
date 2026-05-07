import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as crypto from 'crypto';
import { PaginatedResponse } from '../../shared/pagination/paginated-response';
import { CreateOrderDto, OrderItemDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { UserRole } from '../../shared/enums/user-role.enum';
import { DomainEventBus } from '../../domain/common/events/domain-event.bus';
import { IOrderRepository } from '../../domain/orders/repositories/order.repository.interface';
import { OrderEntity } from '../../domain/orders/entities/order.entity';
import { NotificationsService } from '../notifications/notifications.service';

type OrderItemSnapshot = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

@Injectable()
export class OrdersService {
  constructor(
    @Inject('IOrderRepository')
    private readonly orderRepository: IOrderRepository,
    private readonly eventBus: DomainEventBus,
    private readonly notificationsService: NotificationsService,
  ) {}

  async findAll(
    page = 1,
    pageSize = 20,
  ) {
    const result = await this.orderRepository.findRawAllPaginated(page, pageSize);

    return {
      data: result.data,
      meta: {
        total: result.total,
        page,
        pageSize,
        totalPages: Math.ceil(result.total / pageSize) || 1,
      },
    };
  }

  async findMine(
    userId: string,
    page = 1,
    pageSize = 20,
  ) {
    const result = await this.orderRepository.findRawByCustomerIdPaginated(userId, page, pageSize);

    return {
      data: result.data,
      meta: {
        total: result.total,
        page,
        pageSize,
        totalPages: Math.ceil(result.total / pageSize) || 1,
      },
    };
  }

  async getAdminSummary() {
    return this.orderRepository.getAdminSummary();
  }

  async findOne(id: string) {
    const order = await this.orderRepository.findRawById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }
    return order;
  }

  async create(userId: string, dto: CreateOrderDto) {
    const customer = await this.getCustomerOrThrow(userId);
    const items = await this.validateAndBuildOrderItems(dto.items);
    
    // Domain logic: create order entity (handles calculation of total natively)
    const orderId = crypto.randomUUID();
    const order = OrderEntity.create(
      orderId,
      customer.id,
      items,
      dto.paymentMethod,
      dto.shippingAddress
    );

    // Delegate to repository to save transaction
    const saved = await this.orderRepository.saveOrderTransaction(order, items);

    // Publish domain events
    for (const event of order.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    order.markEventsAsCommitted();

    await this.notificationsService.notifyOrderCreated({
      orderId: saved.id,
      customerId: customer.id,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerName: `${customer.firstName} ${customer.lastName}`.trim(),
      amount: Number(saved.totalAmount),
      paymentMethod: dto.paymentMethod,
      items,
      shippingAddress: saved.shippingAddress,
    });

    return saved;
  }

  async updateStatus(
    id: string,
    dto: UpdateOrderStatusDto,
    actor: AuthenticatedUser,
  ) {
    this.assertAdmin(actor);
    
    // Domain repository
    const order = await this.orderRepository.findById(id);
    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Use entity behavior instead of anemic derivation logic
    order.changeStatus(dto.status, actor.sub);

    // Save entity
    await this.orderRepository.save(order);

    // Publish domain events
    for (const event of order.getUncommittedEvents()) {
      this.eventBus.publish(event);
    }
    order.markEventsAsCommitted();

    return this.orderRepository.findRawById(id);
  }

  private async getCustomerOrThrow(userId: string) {
    const customer = await this.orderRepository.findCustomerById(userId);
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

    const products = await this.orderRepository.findProductsByIds(productIds);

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
    product: { isApproved: boolean; stock: number; name: string; id: string; category: string },
    quantity: number,
  ): void {
    if (!product.isApproved) {
      throw new ForbiddenException(`Product ${product.id} is not approved`);
    }
    if (product.category.toLowerCase() === 'kit') {
      throw new BadRequestException(
        `Le kit ${product.name} est disponible uniquement sur devis.`,
      );
    }
    if (product.stock < quantity) {
      throw new BadRequestException(
        `Insufficient stock for product ${product.name}`,
      );
    }
  }

  private assertAdmin(actor: AuthenticatedUser): void {
    if (actor.role !== UserRole.ADMIN) {
      throw new ForbiddenException('Only admins can update order status');
    }
  }
}
