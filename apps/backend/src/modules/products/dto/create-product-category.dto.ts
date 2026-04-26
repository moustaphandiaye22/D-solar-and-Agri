import { Transform } from 'class-transformer';
import { IsString, MinLength } from 'class-validator';

export class CreateProductCategoryDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le nom de catégorie doit être un texte.' })
  @MinLength(1, { message: 'Le nom de catégorie est obligatoire.' })
  name!: string;
}
