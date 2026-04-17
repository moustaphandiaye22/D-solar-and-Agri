export interface IAggregateRoot {
  readonly id: string;
  getUncommittedEvents(): IDomainEvent[];
  markEventsAsCommitted(): void;
}

import { IDomainEvent } from './domain-event.interface';

export abstract class AggregateRootBase implements IAggregateRoot {
  private readonly uncommittedEvents: IDomainEvent[] = [];

  abstract readonly id: string;

  protected raiseEvent(event: IDomainEvent): void {
    this.uncommittedEvents.push(event);
  }

  getUncommittedEvents(): IDomainEvent[] {
    return [...this.uncommittedEvents];
  }

  markEventsAsCommitted(): void {
    this.uncommittedEvents.length = 0;
  }
}
