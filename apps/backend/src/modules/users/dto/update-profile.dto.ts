import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le prénom doit être un texte.' })
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères.' })
  firstName?: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le nom doit être un texte.' })
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères.' })
  lastName?: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le pays ou la ville doit être un texte.' })
  @MinLength(2, { message: 'Le pays ou la ville doit contenir au moins 2 caractères.' })
  country?: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le téléphone doit être un texte.' })
  @Matches(/^(?:\+221|221)?[\s.-]?(70|75|76|77|78)[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}$/, {
    message: 'Le numéro de téléphone doit être valide.',
  })
  phone?: string;
}
