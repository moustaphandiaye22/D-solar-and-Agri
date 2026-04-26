import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class AddressItemDto {
  @IsString({ message: "Le libellé de l'adresse est obligatoire." })
  @MinLength(2, { message: "Le libellé de l'adresse est trop court." })
  @MaxLength(80, { message: "Le libellé de l'adresse est trop long." })
  label!: string;

  @IsString({ message: "L'adresse complète est obligatoire." })
  @MinLength(10, { message: "L'adresse complète est trop courte." })
  @MaxLength(255, { message: "L'adresse complète est trop longue." })
  line1!: string;

  @IsOptional()
  @IsString({ message: 'Le complément d’adresse est invalide.' })
  @MaxLength(255, { message: 'Le complément d’adresse est trop long.' })
  line2?: string;

  @IsOptional()
  @IsString({ message: 'La ville est invalide.' })
  @MaxLength(80, { message: 'La ville est trop longue.' })
  city?: string;

  @IsOptional()
  @IsString({ message: 'La région est invalide.' })
  @MaxLength(80, { message: 'La région est trop longue.' })
  region?: string;

  @IsOptional()
  @IsString({ message: 'Le pays est invalide.' })
  @MaxLength(80, { message: 'Le pays est trop long.' })
  country?: string;

  @IsOptional()
  @IsString({ message: 'Le téléphone de livraison est invalide.' })
  @MaxLength(30, { message: 'Le téléphone de livraison est trop long.' })
  phone?: string;

  @IsOptional()
  @IsBoolean({ message: 'Le champ adresse par défaut est invalide.' })
  isDefault?: boolean;
}

export class UpdateAddressesDto {
  @IsArray({ message: "La liste d'adresses est invalide." })
  @ValidateNested({ each: true })
  @Type(() => AddressItemDto)
  addresses!: AddressItemDto[];
}
