import { Module } from '@nestjs/common';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { RealisationsController } from './realisations.controller';
import { RealisationsService } from './realisations.service';

@Module({
  imports: [CloudinaryModule],
  controllers: [RealisationsController],
  providers: [RealisationsService],
})
export class RealisationsModule {}
