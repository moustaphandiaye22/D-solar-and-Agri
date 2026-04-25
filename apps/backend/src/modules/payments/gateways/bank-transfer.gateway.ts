import { Injectable } from '@nestjs/common';
import { COMPANY } from '../../../shared/constants/company.constant';
import {
  PaymentGateway,
  PaymentGatewayContext,
  PaymentGatewayResult,
} from '../types/payment-gateway.type';

@Injectable()
export class BankTransferGateway implements PaymentGateway {
  readonly code = 'bank-transfer';
  readonly label = 'Virement bancaire';

  isEnabled() {
    return true;
  }

  async initiate(context: PaymentGatewayContext): Promise<PaymentGatewayResult> {
    return {
      provider: this.code,
      status: 'awaiting_manual_confirmation',
      instructions:
        `Effectuez un virement de ${context.amount} ${context.currency} sur le compte ${COMPANY.bankAccount} (${COMPANY.bankName}) puis transmettez la référence ${context.reference} à l'administrateur pour validation.`,
      metadata: {
        bankAccount: COMPANY.bankAccount,
        bankName: COMPANY.bankName,
        paymentReference: context.reference,
      },
    };
  }
}
