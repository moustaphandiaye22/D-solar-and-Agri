import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { Roles } from '../../shared/decorators/roles.decorator';
import { UserRole } from '../../shared/enums/user-role.enum';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { CloudinaryService } from './cloudinary.service';

@Controller('cloudinary')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class CloudinaryController {
  constructor(private readonly cloudinaryService: CloudinaryService) {}

   @Get('signature')
   getSignature(@Query('folder') folder?: string) {
     return this.cloudinaryService.getUploadSignature(folder);
   }

  @Get('signature/erp-product/:erpProductId')
  getErpProductSignature(
    @Param('erpProductId', ParseUUIDPipe) erpProductId: string,
  ) {
    return this.cloudinaryService.getErpProductUploadSignature(erpProductId);
  }
}
