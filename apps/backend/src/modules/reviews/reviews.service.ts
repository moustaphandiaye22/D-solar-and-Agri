import { Inject, Injectable } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { IReviewRepository } from '../../domain/reviews/repositories/review.repository.interface';

@Injectable()
export class ReviewsService {
  constructor(
    @Inject('IReviewRepository')
    private readonly reviewRepository: IReviewRepository
  ) {}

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
    return this.reviewRepository.findByProductId(productId);
  }

  async create(productId: string, userId: string, dto: CreateReviewDto) {
    return this.reviewRepository.create(productId, userId, dto.rating, dto.comment);
  }
}
