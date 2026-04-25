import { Injectable, NotFoundException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import {
  IReviewRepository,
  ReviewWithAuthor,
} from '../../domain/reviews/repositories/review.repository.interface';

type ReviewWithRelations = Prisma.ReviewGetPayload<{
  include: { author: true; product: true };
}>;

@Injectable()
export class PrismaReviewRepository implements IReviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByProductId(productId: string): Promise<ReviewWithAuthor[]> {
    return this.prisma.review.findMany({
      where: { productId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(
    productId: string,
    userId: string,
    rating: number,
    comment: string,
  ): Promise<ReviewWithAuthor> {
    const [product, author] = await this.prisma.$transaction([
      this.prisma.product.findUnique({ where: { id: productId } }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ]);
    
    if (!product || !author) {
      throw new NotFoundException('Product or author not found');
    }

    const review: ReviewWithRelations = await this.prisma.review.create({
      data: {
        productId,
        authorId: userId,
        rating,
        comment,
      },
      include: { author: true, product: true },
    });

    const { product: _product, ...reviewWithAuthor } = review;
    return reviewWithAuthor;
  }
}
