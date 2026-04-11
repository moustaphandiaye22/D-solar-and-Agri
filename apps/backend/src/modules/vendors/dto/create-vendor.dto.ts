import { IsOptional, IsString } from 'class-validator';

export class CreateVendorDto {
  @IsString()
  storeName!: string;

  @IsString()
  description!: string;

  @IsOptional()
  @IsString()
  city?: string;
}
