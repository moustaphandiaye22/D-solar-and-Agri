import { api } from '../lib/axios';

export const getUploadSignature = async (folder?: string) => {
  const { data } = await api.get('/cloudinary/signature', {
    params: { folder },
  });
  return data;
};
