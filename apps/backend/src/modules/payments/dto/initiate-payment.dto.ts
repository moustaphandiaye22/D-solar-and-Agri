import { IsArray, IsIn, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export enum PaymentProviderCode {
  BANK_TRANSFER = 'bank-transfer',
  CARD = 'card',
  ORANGE_MONEY = 'orange-money',
  WAVE = 'wave',
}

export class InitiatePaymentDto {
  @IsIn(Object.values(PaymentProviderCode), {
    message: 'Le mode de paiement sélectionné est invalide.',
  })
  provider!: PaymentProviderCode;

  @IsNumber({}, { message: 'Le montant du paiement est invalide.' })
  @Min(1, { message: 'Le montant du paiement doit être supérieur à 0.' })
  amount!: number;

  @IsString({ message: 'La devise du paiement est invalide.' })
  currency!: string;

  @IsArray()
  items!: Array<{ name: string; quantity: number }>;

  @IsOptional()
  @IsString()
  orderId?: string;
}
