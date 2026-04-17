import { IRepository } from '../../common/repositories';
import { ProductEntity } from '../entities';

export interface IProductRepository extends IRepository<ProductEntity, string> {
  findApproved(id: string): Promise<ProductEntity | null>;
  findAllApprovedPaginated(
    page: number,
    pageSize: number,
    filters?: {
      category?: string;
      minWattage?: number;
      maxPrice?: number;
    },
  ): Promise<{ data: ProductEntity[]; total: number }>;
  findByVendorId(vendorId: string): Promise<ProductEntity[]>;
  updateStock(productId: string, quantityChange: number): Promise<void>;
}
