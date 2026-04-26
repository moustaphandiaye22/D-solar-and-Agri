import { api } from '../lib/axios';
import type { Review, ReviewPayload } from '../types/models';
import { asApiRecord } from '../utils/api';

const normalizeReview = (raw: unknown): Review => {
  const record = asApiRecord(raw);
  const author = asApiRecord(record.author);

  return {
    id: String(record.id ?? ''),
    productId: String(record.productId ?? ''),
    authorId: String(record.authorId ?? ''),
    author: record.author
      ? {
          id: author.id ? String(author.id) : undefined,
          firstName: typeof author.firstName === 'string' ? author.firstName : undefined,
          lastName: typeof author.lastName === 'string' ? author.lastName : undefined,
          email: typeof author.email === 'string' ? author.email : undefined,
        }
      : null,
    rating: Number(record.rating ?? 0),
    comment: String(record.comment ?? ''),
    createdAt: String(record.createdAt ?? ''),
  };
};

export const fetchReviewsByProduct = async (productId: string): Promise<Review[]> => {
  const { data } = await api.get(`/reviews/product/${productId}`);
  return Array.isArray(data) ? data.map(normalizeReview) : [];
};

export const createReview = async (
  productId: string,
  payload: ReviewPayload,
): Promise<Review> => {
  const { data } = await api.post(`/reviews/product/${productId}`, payload);
  return normalizeReview(data);
};

// Alias for use in ProductDetailPage
export const submitReview = createReview;
