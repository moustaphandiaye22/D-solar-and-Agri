import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateContactDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsNotEmpty({ message: 'Le nom est obligatoire.' })
  @IsString({ message: 'Le nom doit être un texte.' })
  @MinLength(2, { message: 'Le nom doit contenir au moins 2 caractères.' })
  @MaxLength(120, { message: 'Le nom est trop long.' })
  name!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsNotEmpty({ message: "L'adresse email est obligatoire." })
  @IsEmail({}, { message: "L'adresse email n'est pas valide." })
  email!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsNotEmpty({ message: 'Le sujet est obligatoire.' })
  @IsString({ message: 'Le sujet doit être un texte.' })
  @MinLength(3, { message: 'Le sujet doit contenir au moins 3 caractères.' })
  @MaxLength(120, { message: 'Le sujet est trop long.' })
  subject!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsNotEmpty({ message: 'Le message est obligatoire.' })
  @IsString({ message: 'Le message doit être un texte.' })
  @MinLength(10, { message: 'Le message doit contenir au moins 10 caractères.' })
  @MaxLength(3000, { message: 'Le message est trop long.' })
  message!: string;
}
