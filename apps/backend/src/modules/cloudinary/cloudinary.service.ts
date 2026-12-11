import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary } from 'cloudinary';

@Injectable()
export class CloudinaryService {
  constructor(private readonly configService: ConfigService) {
    cloudinary.config({
      cloud_name: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      api_key: this.configService.get<string>('CLOUDINARY_API_KEY'),
      api_secret: this.configService.get<string>('CLOUDINARY_API_SECRET'),
    });
  }

  getUploadSignature(folder = 'solar-marketplace/products') {
    const timestamp = Math.round(Date.now() / 1000);
    const access_mode = 'public';

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, folder, access_mode },
      this.configService.get<string>('CLOUDINARY_API_SECRET') ?? '',
    );

    return {
      timestamp,
      folder,
      access_mode,
      cloudName: this.configService.get<string>('CLOUDINARY_CLOUD_NAME'),
      apiKey: this.configService.get<string>('CLOUDINARY_API_KEY'),
      signature,
    };
  }

  getErpProductUploadSignature(erpProductId: string) {
    const timestamp = Math.round(Date.now() / 1000);
    const publicId = `erp-products/erp-product-${erpProductId}`;
    const access_mode = 'public';
    const overwrite = true;
    const cloudName = this.configService.get<string>('CLOUDINARY_CLOUD_NAME');
    const apiKey = this.configService.get<string>('CLOUDINARY_API_KEY');
    const apiSecret = this.configService.get<string>('CLOUDINARY_API_SECRET');

    if (!cloudName || !apiKey || !apiSecret) {
      throw new InternalServerErrorException(
        'La configuration du stockage des images est incomplète.',
      );
    }

    const signature = cloudinary.utils.api_sign_request(
      { timestamp, public_id: publicId, overwrite, access_mode },
      apiSecret,
    );

    return {
      timestamp,
      publicId,
      overwrite,
      access_mode,
      cloudName,
      apiKey,
      signature,
    };
  }

  async deleteAsset(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'image') {
    if (!publicId.trim()) {
      return;
    }

    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  }
}
