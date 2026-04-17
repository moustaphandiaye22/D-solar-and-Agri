import { IDomainEvent } from '../../common/events';

export class StockDepletedEvent implements IDomainEvent {
  readonly occurredAt = new Date();
  readonly eventType = 'product.stock_depleted';

  constructor(
    readonly aggregateId: string,
    readonly productName: string,
    readonly remainingStock: number,
  ) {}
}
