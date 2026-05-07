import { Injectable } from '@nestjs/common';
import { SettingsService } from '../../settings/settings.service';
import {
  PaymentGateway,
  PaymentGatewayContext,
  PaymentGatewayResult,
} from '../types/payment-gateway.type';

@Injectable()
export class BankTransferGateway implements PaymentGateway {
  readonly code = 'bank-transfer';
  readonly label = 'Virement bancaire';

  constructor(private readonly settingsService: SettingsService) {}

  isEnabled() {
    return true;
  }

  async initiate(context: PaymentGatewayContext): Promise<PaymentGatewayResult> {
    const company = await this.settingsService.getCompanySettings();

    return {
      provider: this.code,
      status: 'awaiting_manual_confirmation',
      instructions:
        `Effectuez un virement de ${context.amount} ${context.currency} au nom de ${company.legalName} sur le compte ${company.accountNumber} (${company.bankName}, IBAN ${company.iban}, SWIFT ${company.swift}) puis transmettez la référence ${context.reference} à l'administrateur pour validation.`,
      metadata: {
        accountHolder: company.legalName,
        bankAccount: company.bankAccount,
        bankName: company.bankName,
        bankCode: company.bankCode,
        branchCode: company.branchCode,
        accountNumber: company.accountNumber,
        ribKey: company.ribKey,
        iban: company.iban,
        bic: company.bic,
        swift: company.swift,
        paymentReference: context.reference,
      },
    };
  }
}
