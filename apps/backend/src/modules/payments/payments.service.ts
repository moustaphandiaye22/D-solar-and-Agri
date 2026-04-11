import { Injectable } from '@nestjs/common';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';

@Injectable()
export class PaymentsService {
  getPaymentProviders() {
    return [
      { code: 'orange-money', label: 'Orange Money', status: 'enabled' },
      { code: 'wave', label: 'Wave', status: 'enabled' },
    ];
  }

  initiatePayment(dto: InitiatePaymentDto) {
    return {
      provider: dto.provider,
      amount: dto.amount,
      currency: dto.currency,
      status: 'pending',
      mode: 'sandbox',
      paymentReference: `PAY-${Date.now()}`,
      checkoutUrl: `https://payments.example.com/${dto.provider}/checkout`,
      items: dto.items,
      orderId: dto.orderId ?? null,
      message:
        'Sandbox payment flow only. Replace with a real Orange Money or Wave integration before production.',
    };
  }
}
