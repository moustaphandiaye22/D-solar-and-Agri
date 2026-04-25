import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';

export class ConfirmPaymentDto {
  @IsIn(['paid', 'failed', 'cancelled'], {
    message: "L'action de confirmation doit être paid, failed ou cancelled.",
  })
  action!: 'paid' | 'failed' | 'cancelled';

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'La note de paiement est trop longue.' })
  note?: string;
}
