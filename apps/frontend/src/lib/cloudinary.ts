import axios from 'axios';
import { getUploadSignature } from '../services/cloudinary';
import { extractApiErrorMessage } from '../utils/api';

export type CloudinaryUploadResult = {
  url: string;
  publicId: string | null;
};

/**
 * Uploads a file (image, video or PDF) to Cloudinary using a signed request.
 * Chooses the matching Cloudinary endpoint based on the file MIME type.
 */
export const uploadFileWithMetadata = async (
  file: File,
  folder = 'solar-marketplace/products',
): Promise<CloudinaryUploadResult> => {
  try {
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    const isPdf = file.type === 'application/pdf';
    const resourceType = isVideo ? 'video' : isImage || isPdf ? 'image' : 'raw';

    // 2. Get security signature and config from our backend
    const signaturePayload = await getUploadSignature(folder);
    const { timestamp, signature, apiKey, cloudName, access_mode } = signaturePayload;

    // 3. Build the FormData for Cloudinary
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('timestamp', timestamp.toString());
    formData.append('signature', signature);
    formData.append('folder', signaturePayload.folder);
    formData.append('access_mode', access_mode);
    // Note: resource_type is not sent as a form field because it is part of the URL path

    // 4. Upload directly to Cloudinary
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
    const response = await axios.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return {
      url: String(response.data.secure_url ?? ''),
      publicId: typeof response.data.public_id === 'string' ? response.data.public_id : null,
    };
  } catch (error: unknown) {
    const message = extractApiErrorMessage(
      error,
      "Erreur lors de l'envoi du fichier vers Cloudinary.",
    );
    console.error('Cloudinary upload error details:', message);
    throw new Error(`Erreur Cloudinary: ${message}`);
  }
};

export const uploadFile = async (
  file: File,
  folder = 'solar-marketplace/products',
): Promise<string> => {
  const result = await uploadFileWithMetadata(file, folder);
  return result.url;
};

/** @deprecated Use uploadFile instead */
export const uploadImage = uploadFile;

export const uploadVideo = (file: File) =>
  uploadFileWithMetadata(file, 'solar-marketplace/realisations');
