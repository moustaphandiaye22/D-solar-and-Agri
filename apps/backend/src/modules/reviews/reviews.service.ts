import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  getHighlights() {
    return [
      {
        author: 'Aminata',
        rating: 5,
        comment: 'Livraison rapide et batterie conforme aux besoins du foyer.',
      },
    ];
  }

  findByProduct(productId: string) {
    return this.prisma.review.findMany({
      where: { productId },
      include: { author: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(productId: string, userId: string, dto: CreateReviewDto) {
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
        rating: dto.rating,
        comment: dto.comment,
      },
      include: { author: true, product: true },
    });
  }
}
