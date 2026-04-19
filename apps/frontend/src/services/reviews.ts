import { api } from '../lib/axios';

export const fetchReviewsByProduct = async (productId: string) => {
  const { data } = await api.get(`/reviews/product/${productId}`);
  return data;
};

export const createReview = async (
  productId: string,
  payload: { rating: number; comment: string },
) => {
  const { data } = await api.post(`/reviews/product/${productId}`, payload);
  return data;
};

// Alias for use in ProductDetailPage
export const submitReview = createReview;

