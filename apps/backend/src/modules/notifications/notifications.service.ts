import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UserRole } from '../../shared/enums/user-role.enum';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';

type NotificationPayload = {
  type: string;
  channel: string;
  recipient: string;
  subject: string;
  message: string;
  orderId?: string;
  customerId?: string;
  metadata?: Record<string, string | number | boolean | null>;
};

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async findMine(user: AuthenticatedUser) {
    const notifications = await this.prisma.notificationLog.findMany({
      where:
        user.role === UserRole.ADMIN
          ? {}
          : {
              OR: [
                { customerId: user.sub },
                { recipient: user.email ?? '__missing__' },
              ],
            },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });

    return notifications.map((notification: { id: any; type: any; channel: any; status: any; recipient: any; subject: any; message: any; orderId: any; readAt: any; createdAt: any; }) => ({
      id: notification.id,
      type: notification.type,
      channel: notification.channel,
      status: notification.status,
      recipient: notification.recipient,
      subject: notification.subject,
      message: notification.message,
      orderId: notification.orderId,
      readAt: notification.readAt,
      createdAt: notification.createdAt,
    }));
  }

  async markRead(user: AuthenticatedUser, id: string) {
    const notification = await this.prisma.notificationLog.findUnique({
      where: { id },
    });

    if (!notification) {
      return { success: true };
    }

    if (
      user.role !== UserRole.ADMIN &&
      notification.customerId !== user.sub &&
      notification.recipient !== user.email
    ) {
      return { success: true };
    }

    await this.prisma.notificationLog.update({
      where: { id },
      data: { readAt: new Date() },
    });

    return { success: true };
  }

  async notify(payload: NotificationPayload) {
    const notification = await this.prisma.notificationLog.create({
      data: {
        type: payload.type,
        channel: payload.channel,
        recipient: payload.recipient,
        subject: payload.subject,
        message: payload.message,
        orderId: payload.orderId,
        customerId: payload.customerId,
        metadata: payload.metadata ?? {},
        status: 'sent',
      },
    });

    this.logger.log(
      `[${payload.channel}] ${payload.type} -> ${payload.recipient} | ${payload.subject}`,
    );

    return notification;
  }

  async notifyOrderCreated(params: {
    orderId: string;
    customerId: string;
    customerEmail: string;
    customerName: string;
    amount: number;
    paymentMethod: string;
  }) {
    return Promise.all([
      this.notify({
        type: 'order.created.customer',
        channel: 'email',
        recipient: params.customerEmail,
        subject: 'Commande enregistrée',
        message: `Bonjour ${params.customerName}, votre commande ${params.orderId} a été enregistrée pour ${params.amount} FCFA avec le mode de paiement ${params.paymentMethod}.`,
        orderId: params.orderId,
        customerId: params.customerId,
      }),
      this.notify({
        type: 'order.created.admin',
        channel: 'email',
        recipient: 'admin@velox-energie.local',
        subject: 'Nouvelle commande reçue',
        message: `Une nouvelle commande ${params.orderId} vient d'être créée pour ${params.amount} FCFA.`,
        orderId: params.orderId,
        customerId: params.customerId,
      }),
    ]);
  }

  async notifyPaymentPending(params: {
    orderId: string;
    customerId: string;
    customerEmail: string;
    customerName: string;
    provider: string;
    reference: string;
    instructions?: string | null;
  }) {
    return this.notify({
      type: 'payment.pending.customer',
      channel: 'email',
      recipient: params.customerEmail,
      subject: 'Paiement en attente',
      message: `Bonjour ${params.customerName}, votre paiement ${params.provider} est en attente. Référence: ${params.reference}.${params.instructions ? ` ${params.instructions}` : ''}`,
      orderId: params.orderId,
      customerId: params.customerId,
      metadata: { provider: params.provider, reference: params.reference },
    });
  }

  async notifyPaymentConfirmed(params: {
    orderId: string;
    customerId: string;
    customerEmail: string;
    customerName: string;
    provider: string;
    reference: string;
  }) {
    return Promise.all([
      this.notify({
        type: 'payment.confirmed.customer',
        channel: 'email',
        recipient: params.customerEmail,
        subject: 'Paiement confirmé',
        message: `Bonjour ${params.customerName}, votre paiement ${params.provider} a été confirmé. Référence: ${params.reference}.`,
        orderId: params.orderId,
        customerId: params.customerId,
      }),
      this.notify({
        type: 'payment.confirmed.admin',
        channel: 'email',
        recipient: 'admin@velox-energie.local',
        subject: 'Paiement confirmé',
        message: `Le paiement ${params.reference} pour la commande ${params.orderId} a été confirmé.`,
        orderId: params.orderId,
        customerId: params.customerId,
      }),
    ]);
  }

  async notifyContactReceived(params: {
    contactId: string;
    name: string;
    email: string;
    subject: string;
  }) {
    return this.notify({
      type: 'contact.received.admin',
      channel: 'email',
      recipient: 'admin@velox-energie.local',
      subject: `Nouveau message contact: ${params.subject}`,
      message: `Le contact ${params.name} (${params.email}) a envoyé un nouveau message. Identifiant: ${params.contactId}.`,
      metadata: { contactId: params.contactId },
    });
  }
}
