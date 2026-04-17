export interface IReviewRepository {
  findByProductId(productId: string): Promise<any[]>;
  create(productId: string, userId: string, rating: number, comment: string): Promise<any>;
}
