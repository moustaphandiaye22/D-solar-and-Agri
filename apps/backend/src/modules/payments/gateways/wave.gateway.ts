import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  PaymentGateway,
  PaymentGatewayContext,
  PaymentGatewayResult,
} from '../types/payment-gateway.type';

type WaveCheckoutSession = {
  id: string;
  wave_launch_url?: string;
  payment_status?: string;
  when_expires?: string;
};

@Injectable()
export class WaveGateway implements PaymentGateway {
  readonly code = 'wave';
  readonly label = 'Wave';

  constructor(private readonly configService: ConfigService) {}

  isEnabled() {
    return Boolean(this.configService.get<string>('WAVE_API_KEY'));
  }

  async initiate(context: PaymentGatewayContext): Promise<PaymentGatewayResult> {
    const apiKey = this.configService.get<string>('WAVE_API_KEY');
    const publicUrl =
      this.configService.get<string>('APP_PUBLIC_URL') ?? 'http://localhost:5173';
    const successUrl =
      this.configService.get<string>('WAVE_SUCCESS_URL') ??
      `${publicUrl}/client/orders`;
    const errorUrl =
      this.configService.get<string>('WAVE_ERROR_URL') ?? `${publicUrl}/cart`;

    if (!apiKey) {
      return {
        provider: this.code,
        status: 'failed',
        instructions:
          "Le connecteur Wave n'est pas encore configuré côté serveur. Ajoutez la variable WAVE_API_KEY.",
      };
    }

    const response = await fetch('https://api.wave.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: String(Math.round(context.amount)),
        currency: context.currency,
        success_url: successUrl,
        error_url: errorUrl,
        client_reference: context.reference,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Wave checkout error: ${errorText}`);
    }

    const payload = (await response.json()) as WaveCheckoutSession;

    return {
      provider: this.code,
      status:
        payload.payment_status === 'succeeded'
          ? 'paid'
          : 'awaiting_customer_action',
      providerReference: payload.id,
      checkoutUrl: payload.wave_launch_url,
      expiresAt: payload.when_expires ? new Date(payload.when_expires) : undefined,
      instructions:
        "Redirigez le client vers l'URL Wave pour finaliser le paiement.",
      metadata: {
        waveCheckoutId: payload.id,
      },
    };
  }
}
