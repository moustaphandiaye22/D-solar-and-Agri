import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { join } from "path";
import { PasswordHasherModule } from "./shared/services/password-hasher.module";
import { InfrastructureModule } from "./infrastructure/infrastructure.module";
import { AuthModule } from "./modules/auth/auth.module";
import { CloudinaryModule } from "./modules/cloudinary/cloudinary.module";
import { NotificationsModule } from "./modules/notifications/notifications.module";
import { HealthModule } from "./modules/health/health.module";
import { OrdersModule } from "./modules/orders/orders.module";
import { PaymentsModule } from "./modules/payments/payments.module";
import { ProductsModule } from "./modules/products/products.module";
import { ReviewsModule } from "./modules/reviews/reviews.module";
import { SettingsModule } from "./modules/settings/settings.module";
import { UsersModule } from "./modules/users/users.module";
import { PrismaModule } from "./prisma/prisma.module";
import { ContactModule } from "./modules/contact/contact.module";
import { RealisationsModule } from "./modules/realisations/realisations.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [
        join(process.cwd(), '.env'),
        join(process.cwd(), 'apps/backend/.env'),
      ],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 20,
      },
    ]),
    PrismaModule,
    PasswordHasherModule,
    InfrastructureModule,
    AuthModule,
    CloudinaryModule,
    UsersModule,
    ProductsModule,
    OrdersModule,
    NotificationsModule,
    HealthModule,
    PaymentsModule,
    ReviewsModule,
    SettingsModule,
    ContactModule,
    RealisationsModule,
  ],
})
export class AppModule {}
