import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { CloudinaryService } from './cloudinary.service';

@Controller('cloudinary')
@UseGuards(JwtAuthGuard)
export class CloudinaryController {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

   @Get('signature')
   getSignature(@Query('folder') folder?: string) {
     return this.cloudinaryService.getUploadSignature(folder);
   }
}
