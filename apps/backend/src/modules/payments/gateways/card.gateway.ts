import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PaymentGateway,
  PaymentGatewayContext,
  PaymentGatewayResult,
} from '../types/payment-gateway.type';

@Injectable()
export class CardGateway implements PaymentGateway {
  readonly code = 'card';
  readonly label = 'Carte bancaire';

  constructor(private readonly configService: ConfigService) {}

  isEnabled() {
    return Boolean(this.configService.get<string>('CARD_PAYMENT_CHECKOUT_URL'));
  }

  async initiate(context: PaymentGatewayContext): Promise<PaymentGatewayResult> {
    const checkoutBaseUrl = this.configService.get<string>('CARD_PAYMENT_CHECKOUT_URL');

    if (!checkoutBaseUrl) {
      return {
        provider: this.code,
        status: 'failed',
        instructions:
          "Le paiement par carte n'est pas encore configuré côté serveur. Ajoutez la variable CARD_PAYMENT_CHECKOUT_URL.",
      };
    }

    const checkoutUrl = new URL(checkoutBaseUrl);
    checkoutUrl.searchParams.set('reference', context.reference);
    checkoutUrl.searchParams.set('amount', String(context.amount));
    checkoutUrl.searchParams.set('currency', context.currency);
    checkoutUrl.searchParams.set('customer_email', context.customerEmail);

    return {
      provider: this.code,
      status: 'awaiting_customer_action',
      checkoutUrl: checkoutUrl.toString(),
      instructions:
        'Redirigez le client vers la plateforme carte pour finaliser le paiement sécurisé.',
      metadata: {
        cardReference: context.reference,
      },
    };
  }
}
