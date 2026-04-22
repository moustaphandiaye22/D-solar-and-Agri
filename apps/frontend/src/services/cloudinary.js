import { api } from '../lib/axios';
export const getUploadSignature = async (folder) => {
    const { data } = await api.get('/cloudinary/signature', {
        params: { folder },
    });
    return data;
};
