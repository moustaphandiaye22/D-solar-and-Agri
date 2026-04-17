import { IRepository } from '../../common/repositories';
import { VendorEntity } from '../entities';

export interface IVendorRepository extends IRepository<VendorEntity, string> {
  findByOwnerId(ownerId: string): Promise<VendorEntity | null>;
  findByOwnerIdWithProducts(ownerId: string): Promise<VendorEntity | null>;
  findByIdWithOwnerAndProducts(id: string): Promise<VendorEntity | null>;
  findAllWithOwnerPaginated(
    page: number,
    pageSize: number,
  ): Promise<{ data: VendorEntity[]; total: number }>;
}
