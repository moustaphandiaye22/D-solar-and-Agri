import axios from 'axios';
import { getUploadSignature } from '../services/cloudinary';

/**
 * Uploads an image to Cloudinary using a signed request from our backend.
 * This is more secure than unsigned uploads and uses your API credentials correctly.
 */
export const uploadImage = async (file: File): Promise<string> => {
  try {
    // 1. Get security signature and config from our backend
    const { timestamp, signature, apiKey, cloudName, folder } = await getUploadSignature();

    // 2. Build the FormData for Cloudinary
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('timestamp', timestamp.toString());
    formData.append('signature', signature);
    formData.append('folder', folder);

    // 3. Upload directly to Cloudinary
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`;
    const response = await axios.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return response.data.secure_url;
  } catch (error: any) {
    console.error('Cloudinary upload error:', error?.response?.data || error.message);
    throw new Error('Erreur lors de l\'upload de l\'image sur Cloudinary');
  }
};
