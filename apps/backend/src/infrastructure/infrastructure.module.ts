import { Global, Module } from "@nestjs/common";
import { PrismaOrderRepository } from "./repositories/prisma-order.repository";
import { PrismaProductRepository } from "./repositories/prisma-product.repository";
import { PrismaUserRepository } from "./repositories/prisma-user.repository";
import { PrismaVendorRepository } from "./repositories/prisma-vendor.repository";
import { PrismaReviewRepository } from "./repositories/prisma-review.repository";
import { DomainEventBus } from "../domain/common/events/domain-event.bus";

@Global()
@Module({
  providers: [
    { provide: 'IOrderRepository', useClass: PrismaOrderRepository },
    { provide: 'IProductRepository', useClass: PrismaProductRepository },
    { provide: 'IUserRepository', useClass: PrismaUserRepository },
    { provide: 'IVendorRepository', useClass: PrismaVendorRepository },
    { provide: 'IReviewRepository', useClass: PrismaReviewRepository },
    DomainEventBus,
  ],
  exports: [
    'IOrderRepository',
    'IProductRepository',
    'IUserRepository',
    'IVendorRepository',
    'IReviewRepository',
    DomainEventBus,
  ],
})
export class InfrastructureModule {}
