import { IRepository } from '../../common/repositories';
import { OrderEntity, OrderItem } from '../entities';
import { CreateOrderDto } from '../../../modules/orders/dto/create-order.dto';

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
  findRawAllPaginated(page: number, pageSize: number): Promise<{ data: any[]; total: number }>;
  findRawByCustomerIdPaginated(customerId: string, page: number, pageSize: number): Promise<{ data: any[]; total: number }>;
  findRawById(id: string): Promise<any>;
  findProductsByIds(productIds: string[]): Promise<any[]>;
  findCustomerById(id: string): Promise<any>;

  saveOrderTransaction(order: OrderEntity, items: OrderItem[]): Promise<any>;
  
  decrementStockForItems(items: OrderItem[]): Promise<void>;
}
