import type { Prisma } from '@prisma/client';

export type ReviewWithAuthor = Prisma.ReviewGetPayload<{
  include: { author: true };
}>;

export interface IReviewRepository {
  findByProductId(productId: string): Promise<ReviewWithAuthor[]>;
  create(
    productId: string,
    userId: string,
    rating: number,
    comment: string,
  ): Promise<ReviewWithAuthor>;
}
