import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PaymentTransactionStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '../../shared/enums/user-role.enum';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { NotificationsService } from '../notifications/notifications.service';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { BankTransferGateway } from './gateways/bank-transfer.gateway';
import { CardGateway } from './gateways/card.gateway';
import { OrangeMoneyGateway } from './gateways/orange-money.gateway';
import { WaveGateway } from './gateways/wave.gateway';
import type { PaymentGateway } from './types/payment-gateway.type';

@Injectable()
export class PaymentsService {
  private readonly gateways: PaymentGateway[];

  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
    bankTransferGateway: BankTransferGateway,
    cardGateway: CardGateway,
    orangeMoneyGateway: OrangeMoneyGateway,
    waveGateway: WaveGateway,
  ) {
    this.gateways = [bankTransferGateway, cardGateway, orangeMoneyGateway, waveGateway];
  }

  getPaymentProviders() {
    return this.gateways.map((gateway) => ({
      code: gateway.code,
      label: gateway.label,
      status: gateway.isEnabled() ? 'enabled' : 'disabled',
      message: gateway.isEnabled()
        ? 'Disponible'
        : 'Configuration requise côté serveur',
    }));
  }

  async initiatePayment(user: AuthenticatedUser, dto: InitiatePaymentDto) {
    if (!dto.orderId) {
      throw new BadRequestException("L'identifiant de commande est obligatoire.");
    }

    const order = await this.prisma.order.findUnique({
      where: { id: dto.orderId },
      include: { customer: true },
    });

    if (!order) {
      throw new NotFoundException('Commande introuvable.');
    }

    if (order.customerId !== user.sub && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException("Vous ne pouvez pas payer cette commande.");
    }

    const gateway = this.gateways.find((item) => item.code === dto.provider);
    if (!gateway) {
      throw new BadRequestException('Le fournisseur de paiement est introuvable.');
    }

    if (!gateway.isEnabled() && gateway.code !== 'bank-transfer') {
      throw new BadRequestException(
        `Le mode de paiement ${gateway.label} n'est pas encore configuré.`,
      );
    }

    const reference = `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const gatewayResult = await gateway.initiate({
      orderId: order.id,
      customerId: order.customerId,
      amount: Number(order.totalAmount),
      currency: dto.currency,
      reference,
      customerEmail: order.customer.email,
      customerPhone: order.customer.phone,
      customerName: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
    });

    const transaction = await this.prisma.paymentTransaction.create({
      data: {
        orderId: order.id,
        customerId: order.customerId,
        provider: gateway.code,
        amount: new Prisma.Decimal(order.totalAmount),
        currency: dto.currency,
        reference,
        providerReference: gatewayResult.providerReference,
        checkoutUrl: gatewayResult.checkoutUrl,
        instructions: gatewayResult.instructions,
        status: this.mapTransactionStatus(gatewayResult.status),
        expiresAt: gatewayResult.expiresAt,
        metadata: gatewayResult.metadata ?? {},
      },
    });

    const updatedOrder = await this.prisma.order.update({
      where: { id: order.id },
      data: {
        paymentMethod: gateway.code,
        paymentStatus:
          gatewayResult.status === 'paid'
            ? 'paid'
            : gatewayResult.status === 'awaiting_manual_confirmation'
              ? 'awaiting-bank-transfer'
              : gatewayResult.status === 'failed'
                ? 'failed'
                : 'pending',
        status: gatewayResult.status === 'paid' ? 'paid' : order.status,
      },
      include: { customer: true },
    });

    if (gatewayResult.status === 'paid') {
      await this.notificationsService.notifyPaymentConfirmed({
        orderId: order.id,
        customerId: order.customerId,
        customerEmail: order.customer.email,
        customerName: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
        provider: gateway.label,
        reference,
      });
    } else {
      await this.notificationsService.notifyPaymentPending({
        orderId: order.id,
        customerId: order.customerId,
        customerEmail: order.customer.email,
        customerName: `${order.customer.firstName} ${order.customer.lastName}`.trim(),
        provider: gateway.label,
        reference,
        instructions: gatewayResult.instructions,
      });
    }

    return {
      provider: gateway.code,
      label: gateway.label,
      amount: Number(order.totalAmount),
      currency: dto.currency,
      status: transaction.status,
      paymentReference: transaction.reference,
      providerReference: transaction.providerReference,
      checkoutUrl: transaction.checkoutUrl,
      instructions: transaction.instructions,
      expiresAt: transaction.expiresAt,
      items: dto.items,
      orderId: updatedOrder.id,
      orderPaymentStatus: updatedOrder.paymentStatus,
    };
  }

  async getTransactionByReference(user: AuthenticatedUser, reference: string) {
    const transaction = await this.prisma.paymentTransaction.findUnique({
      where: { reference },
      include: { order: true },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction introuvable.');
    }

    if (transaction.customerId !== user.sub && user.role !== UserRole.ADMIN) {
      throw new ForbiddenException("Vous ne pouvez pas consulter cette transaction.");
    }

    return transaction;
  }

  async listTransactions(filters: { provider?: string; status?: string }) {
    return this.prisma.paymentTransaction.findMany({
      where: {
        provider: filters.provider || undefined,
        status: filters.status as PaymentTransactionStatus | undefined,
      },
      include: {
        order: {
          include: {
            customer: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 200,
    });
  }

  async exportTransactionsCsv() {
    const transactions = await this.listTransactions({});
    const rows = [
      ['reference', 'provider', 'status', 'amount', 'currency', 'orderId', 'customer', 'email', 'createdAt'],
      ...transactions.map((transaction) => [
        transaction.reference,
        transaction.provider,
        transaction.status,
        Number(transaction.amount).toFixed(2),
        transaction.currency,
        transaction.orderId,
        `${transaction.order.customer.firstName} ${transaction.order.customer.lastName}`.trim(),
        transaction.order.customer.email,
        transaction.createdAt.toISOString(),
      ]),
    ];

    return rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
          .join(','),
      )
      .join('\n');
  }

  async confirmTransaction(
    reference: string,
    dto: ConfirmPaymentDto,
    user: AuthenticatedUser,
  ) {
    if (user.role !== UserRole.ADMIN) {
      throw new ForbiddenException("Vous ne pouvez pas confirmer ce paiement.");
    }

    const transaction = await this.prisma.paymentTransaction.findUnique({
      where: { reference },
      include: { order: { include: { customer: true } } },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction introuvable.');
    }

    const updatedTransaction = await this.prisma.paymentTransaction.update({
      where: { reference },
      data: {
        status: this.mapTransactionStatus(dto.action),
        paidAt: dto.action === 'paid' ? new Date() : null,
        metadata: this.appendNote(transaction.metadata, dto.note),
      },
    });

    await this.prisma.order.update({
      where: { id: transaction.orderId },
      data: {
        paymentStatus:
          dto.action === 'paid'
            ? 'paid'
            : dto.action === 'cancelled'
              ? 'cancelled'
              : 'failed',
        status: dto.action === 'paid' ? 'paid' : transaction.order.status,
      },
    });

    if (dto.action === 'paid') {
      await this.notificationsService.notifyPaymentConfirmed({
        orderId: transaction.orderId,
        customerId: transaction.customerId,
        customerEmail: transaction.order.customer.email,
        customerName: `${transaction.order.customer.firstName} ${transaction.order.customer.lastName}`.trim(),
        provider: transaction.provider,
        reference: transaction.reference,
      });
    }

    return updatedTransaction;
  }

  async handleWebhook(provider: string, payload: unknown) {
    if (provider !== 'wave') {
      return { received: true, provider, status: 'ignored' };
    }

    const record =
      typeof payload === 'object' && payload !== null
        ? (payload as Record<string, unknown>)
        : {};
    const checkoutId = typeof record.id === 'string' ? record.id : null;
    const paymentStatus =
      typeof record.payment_status === 'string' ? record.payment_status : null;

    if (!checkoutId) {
      return { received: true, provider, status: 'ignored' };
    }

    const transaction = await this.prisma.paymentTransaction.findFirst({
      where: { provider: 'wave', providerReference: checkoutId },
      include: { order: { include: { customer: true } } },
    });

    if (!transaction) {
      return { received: true, provider, status: 'unknown-transaction' };
    }

    if (paymentStatus === 'succeeded') {
      await this.prisma.paymentTransaction.update({
        where: { id: transaction.id },
        data: { status: PaymentTransactionStatus.paid, paidAt: new Date() },
      });

      await this.prisma.order.update({
        where: { id: transaction.orderId },
        data: { paymentStatus: 'paid', status: 'paid' },
      });

      await this.notificationsService.notifyPaymentConfirmed({
        orderId: transaction.orderId,
        customerId: transaction.customerId,
        customerEmail: transaction.order.customer.email,
        customerName: `${transaction.order.customer.firstName} ${transaction.order.customer.lastName}`.trim(),
        provider: 'Wave',
        reference: transaction.reference,
      });
    }

    return { received: true, provider, status: 'processed' };
  }

  private mapTransactionStatus(
    status:
      | 'pending'
      | 'awaiting_customer_action'
      | 'awaiting_manual_confirmation'
      | 'paid'
      | 'failed'
      | 'cancelled',
  ): PaymentTransactionStatus {
    const map: Record<string, PaymentTransactionStatus> = {
      pending: PaymentTransactionStatus.pending,
      awaiting_customer_action: PaymentTransactionStatus.awaiting_customer_action,
      awaiting_manual_confirmation:
        PaymentTransactionStatus.awaiting_manual_confirmation,
      paid: PaymentTransactionStatus.paid,
      failed: PaymentTransactionStatus.failed,
      cancelled: PaymentTransactionStatus.cancelled,
    };

    return map[status] ?? PaymentTransactionStatus.pending;
  }

  private appendNote(
    metadata: Prisma.JsonValue,
    note?: string,
  ): Record<string, Prisma.JsonValue> {
    const record =
      typeof metadata === 'object' && metadata !== null && !Array.isArray(metadata)
        ? (metadata as Record<string, Prisma.JsonValue>)
        : {};

    if (!note) {
      return record;
    }

    return {
      ...record,
      adminNote: note,
    };
  }
}
