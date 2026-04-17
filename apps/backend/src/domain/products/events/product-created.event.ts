import { IDomainEvent } from '../../common/events';

export class ProductCreatedEvent implements IDomainEvent {
  readonly occurredAt = new Date();
  readonly eventType = 'product.created';

  constructor(
    readonly aggregateId: string,
    readonly name: string,
    readonly vendorId: string,
    readonly price: number,
  ) {}
}
