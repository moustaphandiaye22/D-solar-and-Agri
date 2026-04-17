import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import * as crypto from 'crypto';
import { IVendorRepository } from "../../domain/vendors/repositories/vendor.repository.interface";
import { VendorEntity } from "../../domain/vendors/entities/vendor.entity";
import { User, UserRole, Vendor } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { PaginatedResponse } from "../../shared/pagination/paginated-response";
import { AuthenticatedUser } from "../../shared/interfaces/authenticated-user.interface";
import { CreateVendorDto } from "./dto/create-vendor.dto";
import { UpdateVendorDto } from "./dto/update-vendor.dto";
import { UserRole as UserRoleEnum } from "../../shared/enums/user-role.enum";

type VendorWithRelations = Vendor & {
  owner: User;
  products?: unknown[];
};

@Injectable()
export class VendorsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('IVendorRepository')
    private readonly vendorRepository: IVendorRepository,
  ) {}

  async findAll(): Promise<PaginatedResponse<VendorWithRelations>> {
    const [data, total] = await this.prisma.$transaction([
      this.prisma.vendor.findMany({
        include: { owner: true },
        orderBy: { storeName: "asc" },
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

  async create(
    ownerId: string,
    dto: CreateVendorDto,
  ): Promise<VendorWithRelations> {
    const owner = await this.getOwnerOrThrow(ownerId);
    await this.assertStoreDoesNotExist(ownerId);

    const vendorId = crypto.randomUUID();
    const isVerified = owner.role === UserRoleEnum.ADMIN;
    
    // Domain modeling
    const vendor = VendorEntity.create(
      vendorId,
      dto.storeName,
      dto.description,
      dto.city ?? "Dakar",
      ownerId,
      isVerified,
    );

    await this.vendorRepository.save(vendor);

    return this.prisma.vendor.findUnique({
      where: { id: vendorId },
      include: { owner: true, products: true },
    }) as any;
  }

  async update(
    id: string,
    dto: UpdateVendorDto,
    actor: AuthenticatedUser,
  ): Promise<VendorWithRelations> {
    await this.getManagedVendorOrThrow(id, actor);

    const vendor = await this.vendorRepository.findById(id);
    if (!vendor) throw new NotFoundException('Vendor not found');

    // Domain modeling
    vendor.updateDetails({
      storeName: dto.storeName,
      description: dto.description,
      city: dto.city,
    });

    await this.vendorRepository.save(vendor);

    return this.prisma.vendor.findUnique({
      where: { id },
      include: { owner: true, products: true },
    }) as any;
  }

  private async getOwnerOrThrow(ownerId: string): Promise<User> {
    const owner = await this.prisma.user.findUnique({ where: { id: ownerId } });
    if (!owner) {
      throw new NotFoundException("Owner not found");
    }
    return owner;
  }

  private async assertStoreDoesNotExist(ownerId: string): Promise<void> {
    const existingStore = await this.prisma.vendor.findFirst({
      where: { ownerId },
    });
    if (existingStore) {
      throw new ConflictException("Vendor store already exists for this owner");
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
      throw new NotFoundException("Vendor not found");
    }
    return vendor;
  }

  private assertCanManageVendor(
    vendor: VendorWithRelations,
    actor: AuthenticatedUser,
  ): void {
    if (actor.role !== UserRoleEnum.ADMIN && vendor.owner.id !== actor.sub) {
      throw new ForbiddenException("You cannot update another vendor store");
    }
  }
}
