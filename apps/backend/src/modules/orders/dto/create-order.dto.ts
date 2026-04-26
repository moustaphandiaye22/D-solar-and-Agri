import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Min,
  MinLength,
  ValidateNested,
} from "class-validator";
import { Transform, Type } from "class-transformer";

export class OrderItemDto {
  @IsUUID('4', { message: 'Le produit sélectionné est invalide.' })
  productId!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'La quantité doit être au minimum de 1.' })
  quantity!: number;
}

export class CreateOrderDto {
  @IsArray({ message: 'La commande doit contenir une liste de produits.' })
  @ArrayMinSize(1, { message: 'Votre panier ne peut pas être vide.' })
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  items!: OrderItemDto[];

  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: 'Le mode de paiement est obligatoire.' })
  paymentMethod!: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
  @IsString({ message: "L'adresse de livraison doit être un texte." })
  @MinLength(10, {
    message: "L'adresse de livraison doit contenir au moins 10 caractères.",
  })
  shippingAddress?: string;
}