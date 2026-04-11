import { IsArray, IsEnum, IsNumber, IsOptional, IsString } from 'class-validator';

export enum PaymentProviderCode {
  ORANGE_MONEY = 'orange-money',
  WAVE = 'wave',
}

export class InitiatePaymentDto {
  @IsEnum(PaymentProviderCode)
  provider!: PaymentProviderCode;

  @IsNumber()
  amount!: number;

  @IsString()
  currency!: string;

  @IsArray()
  items!: Array<{ name: string; quantity: number }>;

  @IsOptional()
  @IsString()
  orderId?: string;
}
