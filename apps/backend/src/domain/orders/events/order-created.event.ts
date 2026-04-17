import { IDomainEvent } from '../../common/events';

export class OrderCreatedEvent implements IDomainEvent {
  readonly occurredAt = new Date();
  readonly eventType = 'order.created';

  constructor(
    readonly aggregateId: string,
    readonly customerId: string,
    readonly totalAmount: number,
    readonly itemCount: number,
  ) {}
}
