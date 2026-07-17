import { Prisma, Realisation } from '@prisma/client';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { PaginatedResponse } from '../../shared/pagination/paginated-response';
import { CloudinaryService } from '../cloudinary/cloudinary.service';
import { CreateRealisationDto } from './dto/create-realisation.dto';
import { RealisationQueryDto } from './dto/realisation-query.dto';
import { UpdateRealisationDto } from './dto/update-realisation.dto';

@Injectable()
export class RealisationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  findPublic(query: RealisationQueryDto = {}): Promise<PaginatedResponse<Realisation>> {
    return this.findPaginated({
      query,
      where: {
        isPublished: true,
        ...this.buildSearchWhere(query.search),
      },
      defaultLimit: 6,
    });
  }

  findAll(query: RealisationQueryDto = {}): Promise<PaginatedResponse<Realisation>> {
    return this.findPaginated({
      query,
      where: this.buildSearchWhere(query.search),
      defaultLimit: 8,
    });
  }

  create(dto: CreateRealisationDto) {
    return this.prisma.realisation.create({
      data: {
        title: dto.title,
        description: dto.description,
        videoUrl: dto.videoUrl,
        publicId: dto.publicId,
        isPublished: dto.isPublished ?? true,
      },
    });
  }

  async update(id: string, dto: UpdateRealisationDto) {
    await this.ensureExists(id);

    return this.prisma.realisation.update({
      where: { id },
      data: {
        title: dto.title,
        description: dto.description,
        videoUrl: dto.videoUrl,
        publicId: dto.publicId,
        isPublished: dto.isPublished,
      },
    });
  }

  async remove(id: string): Promise<{ success: true }> {
    const realisation = await this.ensureExists(id);
    await this.prisma.realisation.delete({ where: { id } });

    if (realisation.publicId) {
      await this.cloudinaryService.deleteAsset(realisation.publicId, 'video');
    }

    return { success: true };
  }

  private async ensureExists(id: string) {
    const realisation = await this.prisma.realisation.findUnique({
      where: { id },
      select: { id: true, publicId: true },
    });

    if (!realisation) {
      throw new NotFoundException('Realisation not found');
    }

    return realisation;
  }

  private async findPaginated({
    query,
    where,
    defaultLimit,
  }: {
    query: RealisationQueryDto;
    where: Prisma.RealisationWhereInput;
    defaultLimit: number;
  }): Promise<PaginatedResponse<Realisation>> {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(24, Math.max(1, query.limit ?? defaultLimit));
    const skip = (page - 1) * limit;

    const [data, total] = await this.prisma.$transaction([
      this.prisma.realisation.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.realisation.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        pageSize: limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  private buildSearchWhere(search?: string): Prisma.RealisationWhereInput {
    const normalized = search?.trim();
    if (!normalized) {
      return {};
    }

    return {
      OR: [
        { title: { contains: normalized, mode: Prisma.QueryMode.insensitive } },
        { description: { contains: normalized, mode: Prisma.QueryMode.insensitive } },
      ],
    };
  }
}
