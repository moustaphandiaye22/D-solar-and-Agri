import { Transform } from 'class-transformer';
import { IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateReviewDto {
  @IsInt({ message: 'La note doit être un nombre entier.' })
  @Min(1, { message: 'La note minimum est de 1 sur 5.' })
  @Max(5, { message: 'La note maximum est de 5 sur 5.' })
  rating!: number;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le commentaire doit être un texte.' })
  @MinLength(10, { message: 'Le commentaire doit contenir au moins 10 caractères.' })
  comment!: string;
}
