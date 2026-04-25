import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PaymentGateway,
  PaymentGatewayContext,
  PaymentGatewayResult,
} from '../types/payment-gateway.type';

@Injectable()
export class OrangeMoneyGateway implements PaymentGateway {
  readonly code = 'orange-money';
  readonly label = 'Orange Money';

  constructor(private readonly configService: ConfigService) {}

  isEnabled() {
    return Boolean(
      this.configService.get<string>('ORANGE_MONEY_CHECKOUT_URL') &&
        this.configService.get<string>('ORANGE_MONEY_MERCHANT_KEY'),
    );
  }

  async initiate(context: PaymentGatewayContext): Promise<PaymentGatewayResult> {
    const checkoutBaseUrl = this.configService.get<string>('ORANGE_MONEY_CHECKOUT_URL');
    const merchantKey = this.configService.get<string>('ORANGE_MONEY_MERCHANT_KEY');

    if (!checkoutBaseUrl || !merchantKey) {
      return {
        provider: this.code,
        status: 'failed',
        instructions:
          "Le connecteur Orange Money n'est pas encore configuré côté serveur. Ajoutez les variables ORANGE_MONEY_CHECKOUT_URL et ORANGE_MONEY_MERCHANT_KEY.",
      };
    }

    const checkoutUrl = new URL(checkoutBaseUrl);
    checkoutUrl.searchParams.set('merchant_key', merchantKey);
    checkoutUrl.searchParams.set('merchant_reference', context.reference);
    checkoutUrl.searchParams.set('amount', String(context.amount));
    checkoutUrl.searchParams.set('currency', context.currency);
    checkoutUrl.searchParams.set('customer_email', context.customerEmail);

    return {
      provider: this.code,
      status: 'awaiting_customer_action',
      checkoutUrl: checkoutUrl.toString(),
      instructions:
        "Redirigez le client vers la page Orange Money pour terminer le paiement avec OTP.",
      metadata: {
        merchantReference: context.reference,
      },
    };
  }
}
