import axios from 'axios';
import { getUploadSignature } from '../services/cloudinary';
import { extractApiErrorMessage } from '../utils/api';

/**
 * Uploads a file (image or PDF) to Cloudinary using a signed request.
 * Chooses the matching Cloudinary endpoint based on the file MIME type.
 */
export const uploadFile = async (file: File): Promise<string> => {
  try {
    // 1. Upload PDFs as image assets so Cloudinary can generate previews.
    const isImage = file.type.startsWith('image/');
    const isPdf = file.type === 'application/pdf';
    const resourceType = isImage || isPdf ? 'image' : 'raw';

    // 2. Get security signature and config from our backend
    const { timestamp, signature, apiKey, cloudName, folder, access_mode } = await getUploadSignature();

    // 3. Build the FormData for Cloudinary
    const formData = new FormData();
    formData.append('file', file);
    formData.append('api_key', apiKey);
    formData.append('timestamp', timestamp.toString());
    formData.append('signature', signature);
    formData.append('folder', folder);
    formData.append('access_mode', access_mode);
    // Note: resource_type is not sent as a form field because it is part of the URL path

    // 4. Upload directly to Cloudinary
    const url = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
    const response = await axios.post(url, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });

    return response.data.secure_url;
  } catch (error: unknown) {
    const message = extractApiErrorMessage(
      error,
      "Erreur lors de l'envoi du fichier vers Cloudinary.",
    );
    console.error('Cloudinary upload error details:', message);
    throw new Error(`Erreur Cloudinary: ${message}`);
  }
};

/** @deprecated Use uploadFile instead */
export const uploadImage = uploadFile;
