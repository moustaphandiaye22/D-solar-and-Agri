import { Transform } from 'class-transformer';
import { IsArray, IsInt, IsNumber, IsOptional, IsString, MaxLength, Min, MinLength } from 'class-validator';

export class CreateProductDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le nom du produit doit être un texte.' })
  @MinLength(3, { message: 'Le nom du produit doit contenir au moins 3 caractères.' })
  @MaxLength(160, { message: 'Le nom du produit est trop long.' })
  name!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'La description doit être un texte.' })
  @MinLength(10, { message: 'La description doit contenir au moins 10 caractères.' })
  description!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'La catégorie est obligatoire.' })
  @MinLength(1, { message: 'La catégorie est obligatoire.' })
  category!: string;

  @IsNumber({}, { message: 'Le prix doit être un nombre.' })
  @Min(0, { message: 'Le prix ne peut pas être négatif.' })
  price!: number;

  @IsInt({ message: 'La puissance doit être un nombre entier.' })
  @Min(0, { message: 'La puissance ne peut pas être négative.' })
  wattage!: number;

  @IsInt({ message: 'Le stock doit être un nombre entier.' })
  @Min(0, { message: 'Le stock ne peut pas être négatif.' })
  stock!: number;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: "L'URL de l'image doit être un texte." })
  imageUrl?: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: "L'URL du PDF doit être un texte." })
  pdfUrl?: string;

  @IsOptional()
  @IsArray({ message: 'Les caractéristiques doivent être une liste.' })
  specs?: Array<{ label: string; value: string }>;
}
