import { AggregateRootBase } from '../../common/events';
import { OrderCreatedEvent } from '../events/order-created.event';
import { OrderStatusChangedEvent } from '../events/order-status-changed.event';

export type OrderItem = {
  productId: string;
  name: string;
  quantity: number;
  unitPrice: number;
};

export type OrderProps = {
  id: string;
  customerId: string;
  items: OrderItem[];
  totalAmount: number;
  status: string;
  paymentMethod: string;
  paymentStatus: string;
  shippingAddress?: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export class OrderEntity extends AggregateRootBase {
  readonly id: string;
  readonly customerId: string;
  readonly items: OrderItem[];
  readonly totalAmount: number;
  status: string;
  readonly paymentMethod: string;
  paymentStatus: string;
  readonly shippingAddress: string | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;

  constructor(props: OrderProps) {
    super();
    this.id = props.id;
    this.customerId = props.customerId;
    this.items = props.items;
    this.totalAmount = props.totalAmount;
    this.status = props.status;
    this.paymentMethod = props.paymentMethod;
    this.paymentStatus = props.paymentStatus;
    this.shippingAddress = props.shippingAddress ?? null;
    this.createdAt = props.createdAt;
    this.updatedAt = props.updatedAt;
  }

  static create(
    id: string,
    customerId: string,
    items: OrderItem[],
    paymentMethod: string,
    shippingAddress?: string,
  ): OrderEntity {
    const totalAmount = items.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );

    const order = new OrderEntity({
      id,
      customerId,
      items,
      totalAmount,
      status: 'pending',
      paymentMethod,
      paymentStatus: 'pending',
      shippingAddress: shippingAddress ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    order.raiseEvent(
      new OrderCreatedEvent(order.id, order.customerId, order.totalAmount, items.length),
    );

    return order;
  }

  changeStatus(newStatus: string, changedBy?: string): void {
    const oldStatus = this.status;
    if (oldStatus === newStatus) return;

    this.status = newStatus;

    if (newStatus === 'paid') {
      this.paymentStatus = 'paid';
    } else if (newStatus === 'cancelled') {
      this.paymentStatus = 'cancelled';
    }

    this.raiseEvent(
      new OrderStatusChangedEvent(this.id, oldStatus, newStatus, this.paymentStatus),
    );
  }

  isPending(): boolean {
    return this.status === 'pending';
  }

  isCancelled(): boolean {
    return this.status === 'cancelled';
  }

  isPaid(): boolean {
    return this.status === 'paid' || this.paymentStatus === 'paid';
  }

  getItemCount(): number {
    return this.items.length;
  }

  getItemQuantity(): number {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }
}
