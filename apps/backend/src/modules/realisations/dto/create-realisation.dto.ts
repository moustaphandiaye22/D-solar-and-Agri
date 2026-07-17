import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateRealisationDto {
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le titre doit etre un texte.' })
  @MinLength(3, { message: 'Le titre doit contenir au moins 3 caracteres.' })
  @MaxLength(160, { message: 'Le titre est trop long.' })
  title!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'La description doit etre un texte.' })
  @MinLength(10, { message: 'La description doit contenir au moins 10 caracteres.' })
  description!: string;

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: "L'URL de la video doit etre un texte." })
  @MinLength(8, { message: "L'URL de la video est obligatoire." })
  videoUrl!: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le publicId doit etre un texte.' })
  publicId?: string;

  @IsOptional()
  @IsBoolean({ message: 'Le statut de publication doit etre un booleen.' })
  isPublished?: boolean;
}
