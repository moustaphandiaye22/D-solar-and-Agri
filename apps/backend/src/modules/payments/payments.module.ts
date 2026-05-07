import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../prisma/prisma.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { SettingsModule } from '../settings/settings.module';
import { BankTransferGateway } from './gateways/bank-transfer.gateway';
import { OrangeMoneyGateway } from './gateways/orange-money.gateway';
import { WaveGateway } from './gateways/wave.gateway';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';

@Module({
  imports: [ConfigModule, PrismaModule, NotificationsModule, SettingsModule],
  providers: [
    PaymentsService,
    BankTransferGateway,
    OrangeMoneyGateway,
    WaveGateway,
  ],
  controllers: [PaymentsController],
  exports: [PaymentsService],
})
export class PaymentsModule {}
