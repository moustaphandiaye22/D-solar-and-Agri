/**
 * Enum mappings between Domain layer and Prisma schema.
 * When adding a new enum value, update both the TypeScript enum files and the Prisma schema.
 */

import { UserRole } from "./user-role.enum";
import { ProductCategory } from "../../modules/products/enums/product-category.enum";
import { OrderStatus } from "../../modules/orders/enums/order-status.enum";

export const DomainEnums = {
  UserRole,
  ProductCategory,
  OrderStatus,
} as const;
