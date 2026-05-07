import type { Prisma, Product, User } from '@prisma/client';
import { IRepository } from '../../common/repositories';
import { OrderEntity, OrderItem } from '../entities';
import { CreateOrderDto } from '../../../modules/orders/dto/create-order.dto';

export type OrderWithCustomer = Prisma.OrderGetPayload<{
  include: { customer: true };
}>;

export interface IOrderRepository extends IRepository<OrderEntity, string> {
  createFromDto(dto: CreateOrderDto, customerId: string): Promise<OrderEntity>;
  findByCustomerId(customerId: string): Promise<OrderEntity[]>;
  findAllPaginated(page: number, pageSize: number): Promise<{ data: OrderEntity[]; total: number }>;
  findByCustomerIdPaginated(
    customerId: string,
    page: number,
    pageSize: number,
  ): Promise<{ data: OrderEntity[]; total: number }>;
  
  // Read Models (Query side for UI)
  findRawAllPaginated(page: number, pageSize: number): Promise<{ data: OrderWithCustomer[]; total: number }>;
  findRawByCustomerIdPaginated(customerId: string, page: number, pageSize: number): Promise<{ data: OrderWithCustomer[]; total: number }>;
  findRawById(id: string): Promise<OrderWithCustomer | null>;
  getAdminSummary(): Promise<{
    revenue: number;
    paidOrders: number;
    totalOrders: number;
    statusCounts: Record<string, number>;
  }>;
  findProductsByIds(productIds: string[]): Promise<Product[]>;
  findCustomerById(id: string): Promise<User | null>;

  saveOrderTransaction(order: OrderEntity, items: OrderItem[]): Promise<OrderWithCustomer>;
  
  decrementStockForItems(items: OrderItem[]): Promise<void>;
}
