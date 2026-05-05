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
        `Effectuez un virement de ${context.amount} ${context.currency} au nom de ${COMPANY.legalName} sur le compte ${COMPANY.accountNumber} (${COMPANY.bankName}, IBAN ${COMPANY.iban}, SWIFT ${COMPANY.swift}) puis transmettez la référence ${context.reference} à l'administrateur pour validation.`,
      metadata: {
        accountHolder: COMPANY.legalName,
        bankAccount: COMPANY.bankAccount,
        bankName: COMPANY.bankName,
        bankCode: COMPANY.bankCode,
        branchCode: COMPANY.branchCode,
        accountNumber: COMPANY.accountNumber,
        ribKey: COMPANY.ribKey,
        iban: COMPANY.iban,
        bic: COMPANY.bic,
        swift: COMPANY.swift,
        paymentReference: context.reference,
      },
    };
  }
}
