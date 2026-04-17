import { IDomainEvent } from '../../common/events';

export class OrderStatusChangedEvent implements IDomainEvent {
  readonly occurredAt = new Date();
  readonly eventType = 'order.status_changed';

  constructor(
    readonly aggregateId: string,
    readonly oldStatus: string,
    readonly newStatus: string,
    readonly paymentStatus?: string,
  ) {}
}
