/**
 * Enum mappings between Domain layer and Prisma schema.
 * When adding a new enum value, update both the TypeScript enum files and the Prisma schema.
 */

import { UserRole } from "./user-role.enum";
import { OrderStatus } from "../../modules/orders/enums/order-status.enum";

export const DomainEnums = {
  UserRole,
  OrderStatus,
} as const;
