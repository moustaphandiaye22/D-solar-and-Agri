export interface IDomainEvent {
  readonly occurredAt: Date;
  readonly aggregateId: string;
  readonly eventType: string;
}
