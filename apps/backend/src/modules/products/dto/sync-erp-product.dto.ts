import { Transform } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsInt,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

export class SyncErpProductDto {
  @IsOptional()
  @IsString({ message: "La référence SKU doit être un texte." })
  @MaxLength(32, { message: "La référence SKU est trop longue." })
  sku?: string | null;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString({ message: "Le nom du produit doit être un texte." })
  @MinLength(3, {
    message: "Le nom du produit doit contenir au moins 3 caractères.",
  })
  @MaxLength(200, { message: "Le nom du produit est trop long." })
  name!: string;

  @IsString({ message: "La description doit être un texte." })
  @MaxLength(200_000, { message: "La description est trop longue." })
  description!: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsString({ message: "La catégorie est obligatoire." })
  @MinLength(1, { message: "La catégorie est obligatoire." })
  @MaxLength(200, { message: "La catégorie est trop longue." })
  category!: string;

  @IsOptional()
  @IsIn(['solar', 'agricultural', 'plumbing', 'electricity'])
  family?: 'solar' | 'agricultural' | 'plumbing' | 'electricity';

  @IsNumber(
    { maxDecimalPlaces: 2 },
    { message: "Le prix TTC doit avoir au plus deux décimales." },
  )
  @Min(0, { message: "Le prix TTC ne peut pas être négatif." })
  @Max(9_999_999_999.99, {
    message: "Le prix TTC dépasse la limite autorisée.",
  })
  price!: number;

  @IsInt({ message: "La puissance doit être un nombre entier." })
  @Min(0, { message: "La puissance ne peut pas être négative." })
  @Max(2_147_483_647, { message: "La puissance dépasse la limite autorisée." })
  wattage!: number;

  @IsInt({ message: "Le stock doit être un nombre entier." })
  @Min(0, { message: "Le stock ne peut pas être négatif." })
  @Max(2_147_483_647, { message: "Le stock dépasse la limite autorisée." })
  stock!: number;

  @IsOptional()
  @IsUrl(
    { protocols: ["https"], require_protocol: true },
    { message: "L'URL de l'image doit être sécurisée." },
  )
  imageUrl?: string | null;

  @IsOptional()
  @IsUrl(
    { protocols: ["https"], require_protocol: true },
    { message: "L’URL du PDF doit être sécurisée." },
  )
  pdfUrl?: string | null;

  @IsOptional()
  @IsArray({ message: "Les caractéristiques doivent être une liste." })
  specs?: Array<Record<string, unknown>>;

  @IsBoolean({ message: "Le statut de publication est invalide." })
  isApproved!: boolean;
}
