import { IDomainEvent } from '../../common/events';

export class ProductApprovedEvent implements IDomainEvent {
  readonly occurredAt = new Date();
  readonly eventType = 'product.approved';

  constructor(
    readonly aggregateId: string,
    readonly approvedBy?: string,
  ) {}
}
