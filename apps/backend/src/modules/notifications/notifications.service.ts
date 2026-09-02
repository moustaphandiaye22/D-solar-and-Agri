import { Injectable, Logger } from '@nestjs/common';
import type { NotificationLog } from '@prisma/client';
import { createHmac, timingSafeEqual } from 'crypto';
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

type OrderItemSummary = {
  name: string;
  quantity: number;
  unitPrice: number;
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
        status: payload.channel === 'sms' ? 'queued' : 'sent',
      },
    });

    if (payload.channel === 'sms') {
      return this.sendSms(notification, payload);
    }

    this.logger.log(
      `[${payload.channel}] ${payload.type} -> ${payload.recipient} | ${payload.subject}`,
    );

    return notification;
  }

  async notifyOrderCreated(params: {
    orderId: string;
    customerId: string;
    customerEmail: string;
    customerPhone?: string | null;
    customerName: string;
    amount: number;
    paymentMethod: string;
    items?: OrderItemSummary[];
    shippingAddress?: string | null;
  }) {
    const notifications: Promise<NotificationLog>[] = [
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
        recipient: 'admin@d-solarandagri.local',
        subject: 'Nouvelle commande reçue',
        message: `Une nouvelle commande ${params.orderId} vient d'être créée pour ${params.amount} FCFA.`,
        orderId: params.orderId,
        customerId: params.customerId,
      }),
    ];

    if (params.customerPhone) {
      notifications.push(
        this.notify({
          type: 'order.created.customer.sms',
          channel: 'sms',
          recipient: params.customerPhone,
          subject: 'Commande enregistrée',
          message: this.buildOrderCreatedSms(params),
          orderId: params.orderId,
          customerId: params.customerId,
        }),
      );
    }

    return Promise.all(notifications);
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
        recipient: 'admin@d-solarandagri.local',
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
      recipient: 'admin@d-solarandagri.local',
      subject: `Nouveau message contact: ${params.subject}`,
      message: `Le contact ${params.name} (${params.email}) a envoyé un nouveau message. Identifiant: ${params.contactId}.`,
      metadata: { contactId: params.contactId },
    });
  }

  isValidTwilioWebhook(
    signature: string | undefined,
    params: Record<string, string | undefined>,
  ): boolean {
    const callbackUrl = process.env.TWILIO_STATUS_CALLBACK_URL;
    const authToken = process.env.TWILIO_AUTH_TOKEN;

    if (!callbackUrl || !authToken) {
      const isProduction = process.env.NODE_ENV === 'production';
      const message =
        'TWILIO_STATUS_CALLBACK_URL non configure: verification de signature webhook indisponible.';

      if (isProduction) {
        this.logger.error(message);
        return false;
      }

      this.logger.warn(message);
      return true;
    }

    if (!signature) {
      return false;
    }

    const signedPayload = Object.keys(params)
      .sort()
      .reduce((payload, key) => `${payload}${key}${params[key] ?? ''}`, callbackUrl);
    const expectedSignature = createHmac('sha1', authToken)
      .update(signedPayload)
      .digest('base64');

    return this.safeCompare(signature, expectedSignature);
  }

  async updateSmsStatusFromTwilio(params: Record<string, string | undefined>) {
    const providerMessageId = params.MessageSid ?? params.SmsSid;
    const providerStatus = params.MessageStatus ?? params.SmsStatus;

    if (!providerMessageId || !providerStatus) {
      this.logger.warn('Webhook Twilio ignore: MessageSid ou MessageStatus manquant.');
      return;
    }

    const notification = await this.prisma.notificationLog.findUnique({
      where: { providerMessageId },
    });

    if (!notification) {
      this.logger.warn(`Webhook Twilio ignore: notification introuvable pour ${providerMessageId}.`);
      return;
    }

    await this.prisma.notificationLog.update({
      where: { id: notification.id },
      data: {
        status: this.normalizeTwilioStatus(providerStatus),
        metadata: {
          ...this.asRecord(notification.metadata),
          provider: 'twilio',
          providerMessageId,
          providerStatus,
          errorCode: params.ErrorCode ?? null,
          errorMessage: params.ErrorMessage ?? null,
          lastStatusCallbackAt: new Date().toISOString(),
        },
      },
    });

    this.logger.log(
      `[sms] ${notification.type} ${providerMessageId} -> ${providerStatus}`,
    );
  }

  private buildOrderCreatedSms(params: {
    orderId: string;
    customerName: string;
    amount: number;
    paymentMethod: string;
    items?: OrderItemSummary[];
    shippingAddress?: string | null;
  }): string {
    const orderReference = params.orderId.slice(0, 8).toUpperCase();
    const firstItem = params.items?.[0];
    const itemLabel = firstItem
      ? `${this.shorten(firstItem.name, 18)} x${firstItem.quantity}`
      : 'details commande';
    const shippingLabel = params.shippingAddress
      ? this.shorten(params.shippingAddress.split(',')[0], 14)
      : 'a confirmer';

    return `D-Solar and Agri : commande #${orderReference} reçue. ${itemLabel}. Total ${this.formatAmount(params.amount)} FCFA. Paiement ${params.paymentMethod}. Livraison ${shippingLabel}. Merci.`;
  }

  private formatAmount(amount: number): string {
    return Math.round(amount).toString();
  }

  private shorten(value: string, maxLength: number): string {
    const normalized = value.replace(/\s+/g, ' ').trim();

    if (normalized.length <= maxLength) {
      return normalized;
    }

    return normalized.slice(0, maxLength - 1).trimEnd();
  }

  private async sendSms(
    notification: NotificationLog,
    payload: NotificationPayload,
  ) {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromPhone = process.env.TWILIO_FROM_PHONE;

    if (!accountSid || !authToken || !fromPhone) {
      this.logger.warn('Twilio non configure: SMS conserve en echec.');
      return this.prisma.notificationLog.update({
        where: { id: notification.id },
        data: {
          status: 'failed',
          metadata: {
            ...(payload.metadata ?? {}),
            error: 'Twilio configuration missing',
          },
        },
      });
    }

    const response = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          From: fromPhone,
          To: payload.recipient,
          Body: payload.message,
          ...(process.env.TWILIO_STATUS_CALLBACK_URL
            ? { StatusCallback: process.env.TWILIO_STATUS_CALLBACK_URL }
            : {}),
        }),
      },
    );

    if (!response.ok) {
      const errorText = await response.text();
      this.logger.error(
        `Echec SMS Twilio vers ${payload.recipient}: ${response.status} ${errorText}`,
      );

      return this.prisma.notificationLog.update({
        where: { id: notification.id },
        data: {
          status: 'failed',
          metadata: {
            ...(payload.metadata ?? {}),
            provider: 'twilio',
            statusCode: response.status,
            error: errorText.slice(0, 500),
          },
        },
      });
    }

    const result = (await response.json()) as { sid?: string; status?: string };
    this.logger.log(`[sms] ${payload.type} -> ${payload.recipient}`);

    return this.prisma.notificationLog.update({
      where: { id: notification.id },
      data: {
        status: this.normalizeTwilioStatus(result.status ?? 'sent'),
        providerMessageId: result.sid ?? null,
        metadata: {
          ...(payload.metadata ?? {}),
          provider: 'twilio',
          providerMessageId: result.sid ?? null,
          providerStatus: result.status ?? null,
        },
      },
    });
  }

  private normalizeTwilioStatus(status: string): string {
    if (status === 'delivered') return 'delivered';
    if (status === 'failed' || status === 'undelivered') return 'failed';
    if (status === 'queued' || status === 'accepted' || status === 'scheduled') {
      return 'queued';
    }
    if (status === 'sent' || status === 'sending') return 'sent';
    return status;
  }

  private safeCompare(value: string, expected: string): boolean {
    const valueBuffer = Buffer.from(value);
    const expectedBuffer = Buffer.from(expected);

    return (
      valueBuffer.length === expectedBuffer.length &&
      timingSafeEqual(valueBuffer, expectedBuffer)
    );
  }

  private asRecord(value: unknown): Record<string, string | number | boolean | null> {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return {};
    }

    return value as Record<string, string | number | boolean | null>;
  }
}
