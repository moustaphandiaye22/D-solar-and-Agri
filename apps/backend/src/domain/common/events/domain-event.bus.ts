import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { IDomainEvent } from './domain-event.interface';
import { Subject, Subscription } from 'rxjs';

export type DomainEventHandler = (event: IDomainEvent) => Promise<void>;

@Injectable()
export class DomainEventBus implements OnModuleDestroy {
  private readonly eventStream$ = new Subject<IDomainEvent>();
  private readonly handlers = new Map<string, DomainEventHandler[]>();
  private subscription?: Subscription;

  constructor() {
    this.subscription = this.eventStream$.subscribe((event) => {
      const eventHandlers = this.handlers.get(event.eventType) || [];
      for (const handler of eventHandlers) {
        handler(event).catch((error) => {
          console.error(`Error handling event ${event.eventType}:`, error);
        });
      }
    });
  }

  publish(event: IDomainEvent): void {
    this.eventStream$.next(event);
  }

  register(eventType: string, handler: DomainEventHandler): void {
    const existingHandlers = this.handlers.get(eventType) || [];
    this.handlers.set(eventType, [...existingHandlers, handler]);
  }

  onModuleDestroy(): void {
    this.subscription?.unsubscribe();
    this.eventStream$.complete();
  }
}
