import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { User, UserRole, Vendor } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginatedResponse } from '../../shared/pagination/paginated-response';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';

type VendorWithRelations = Vendor & {
  owner: User;
  products?: unknown[];
};

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<PaginatedResponse<VendorWithRelations>> {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.vendor.findMany({
        include: { owner: true },
        orderBy: { storeName: 'asc' },
      }),
      this.prisma.vendor.count(),
    ]);

    return {
      data,
      meta: {
        total,
        page: 1,
        pageSize: data.length,
      },
    };
  }

  findByOwner(ownerId: string): Promise<VendorWithRelations | null> {
    return this.prisma.vendor.findFirst({
      where: { ownerId },
      include: { owner: true, products: true },
    });
  }

  findOne(id: string): Promise<VendorWithRelations | null> {
    return this.prisma.vendor.findUnique({
      where: { id },
      include: { owner: true, products: true },
    });
  }

  async create(ownerId: string, dto: CreateVendorDto): Promise<VendorWithRelations> {
    const owner = await this.getOwnerOrThrow(ownerId);
    await this.assertStoreDoesNotExist(ownerId);

    return this.prisma.vendor.create({
      data: {
        storeName: dto.storeName,
        description: dto.description,
        city: dto.city ?? 'Dakar',
        ownerId,
        isVerified: owner.role === UserRole.admin,
      },
      include: { owner: true, products: true },
    });
  }

  async update(
    id: string,
    dto: UpdateVendorDto,
    actor: AuthenticatedUser,
  ): Promise<VendorWithRelations> {
    const vendor = await this.getManagedVendorOrThrow(id, actor);
    return this.prisma.vendor.update({
      where: { id: vendor.id },
      data: dto,
      include: { owner: true, products: true },
    });
  }

  private async getOwnerOrThrow(ownerId: string): Promise<User> {
    const owner = await this.prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) {
      throw new NotFoundException('Owner not found');
    }
    return owner;
  }

  private async assertStoreDoesNotExist(ownerId: string): Promise<void> {
    const existingStore = await this.prisma.vendor.findFirst({
      where: { ownerId },
    });
    if (existingStore) {
      throw new ConflictException('Vendor store already exists for this owner');
    }
  }

  private async getManagedVendorOrThrow(
    id: string,
    actor: AuthenticatedUser,
  ): Promise<VendorWithRelations> {
    const vendor = await this.loadVendorOrThrow(id);
    this.assertCanManageVendor(vendor, actor);
    return vendor;
  }

  private async loadVendorOrThrow(id: string): Promise<VendorWithRelations> {
    const vendor = await this.findOne(id);
    if (!vendor) {
      throw new NotFoundException('Vendor not found');
    }
    return vendor;
  }

  private assertCanManageVendor(
    vendor: VendorWithRelations,
    actor: AuthenticatedUser,
  ): void {
    if (actor.role !== 'admin' && vendor.owner.id !== actor.sub) {
      throw new ForbiddenException('You cannot update another vendor store');
    }
  }
}
