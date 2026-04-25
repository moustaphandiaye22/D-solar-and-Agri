import { Transform } from 'class-transformer';
import { IsEmail, IsIn, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '../../../shared/enums/user-role.enum';

export class RegisterDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le prénom doit être un texte.' })
  @MinLength(2, { message: 'Le prénom doit contenir au moins 2 caractères.' })
  @MaxLength(80, { message: 'Le prénom est trop long.' })
  firstName!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le nom doit être un texte.' })
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères.' })
  @MaxLength(80, { message: 'Le nom est trop long.' })
  lastName!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsEmail({}, { message: "L'adresse email n'est pas valide." })
  email!: string;

  @IsString({ message: 'Le mot de passe doit être un texte.' })
  @MinLength(8, { message: 'Le mot de passe doit contenir au moins 8 caractères.' })
  password!: string;

  @IsOptional()
  @IsIn([UserRole.CLIENT], { message: 'Seul le rôle client est autorisé.' })
  role?: UserRole.CLIENT;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le pays doit être un texte.' })
  @MinLength(2, { message: 'Le pays doit contenir au moins 2 caractères.' })
  country?: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le téléphone doit être un texte.' })
  @Matches(/^(?:\+221|221)?[\s.-]?(70|75|76|77|78)[\s.-]?\d{3}[\s.-]?\d{2}[\s.-]?\d{2}$/, {
    message: 'Le numéro de téléphone doit être valide.',
  })
  phone?: string;
}
