import { Injectable } from '@nestjs/common';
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

  async deleteAsset(publicId: string, resourceType: 'image' | 'video' | 'raw' = 'image') {
    if (!publicId.trim()) {
      return;
    }

    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });
  }
}
