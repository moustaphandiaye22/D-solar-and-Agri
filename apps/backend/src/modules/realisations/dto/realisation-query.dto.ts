import { Transform } from 'class-transformer';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../../shared/pagination/pagination-query.dto';

export class RealisationQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'La recherche doit etre un texte.' })
  @MaxLength(120, { message: 'La recherche est trop longue.' })
  search?: string;
}
