import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IReviewRepository } from '../../domain/reviews/repositories/review.repository.interface';

@Injectable()
export class PrismaReviewRepository implements IReviewRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByProductId(productId: string): Promise<any[]> {
    return this.prisma.review.findMany({
      where: { productId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(productId: string, userId: string, rating: number, comment: string): Promise<any> {
    const [product, author] = await this.prisma.$transaction([
      this.prisma.product.findUnique({ where: { id: productId } }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ]);
    
    if (!product || !author) {
      throw new NotFoundException('Product or author not found');
    }

    return this.prisma.review.create({
      data: {
        productId,
        authorId: userId,
        rating,
        comment,
      },
      include: { author: true, product: true },
    });
  }
}
