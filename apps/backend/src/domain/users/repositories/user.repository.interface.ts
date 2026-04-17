import { IRepository } from '../../common/repositories';
import { UserEntity } from '../entities';

export interface IUserRepository extends IRepository<UserEntity, string> {
  findByEmail(email: string): Promise<UserEntity | null>;
  findByEmailWithSecrets(email: string): Promise<UserEntity | null>;
  findByIdWithSecrets(id: string): Promise<UserEntity | null>;
  updateRefreshTokenHash(id: string, hash: string | null): Promise<void>;
  findAllPaginated(
    page: number,
    pageSize: number,
  ): Promise<{ data: UserEntity[]; total: number }>;
}
