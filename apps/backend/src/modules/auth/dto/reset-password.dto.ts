import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString({ message: 'Le jeton de réinitialisation est obligatoire.' })
  token!: string;

  @IsString({ message: 'Le nouveau mot de passe est obligatoire.' })
  @MinLength(8, {
    message: 'Le nouveau mot de passe doit contenir au moins 8 caractères.',
  })
  password!: string;
}
