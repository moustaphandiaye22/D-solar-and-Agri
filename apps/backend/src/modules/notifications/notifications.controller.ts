import {
  Body,
  Controller,
  Get,
  Headers,
  HttpCode,
  Param,
  Patch,
  Post,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@CurrentUser() user: AuthenticatedUser) {
    return this.notificationsService.findMine(user);
  }

  @Patch(':id/read')
  @UseGuards(JwtAuthGuard)
  markRead(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.notificationsService.markRead(user, id);
  }

  @Post('twilio/status')
  @HttpCode(200)
  async handleTwilioStatus(
    @Body() body: Record<string, string | undefined>,
    @Headers('x-twilio-signature') signature?: string,
  ) {
    if (!this.notificationsService.isValidTwilioWebhook(signature, body)) {
      throw new UnauthorizedException('Invalid Twilio signature');
    }

    await this.notificationsService.updateSmsStatusFromTwilio(body);
    return { received: true };
  }
}
