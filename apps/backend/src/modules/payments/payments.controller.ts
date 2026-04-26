import { Body, Controller, Get, Param, Patch, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import type { Response } from 'express';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { Roles } from '../../shared/decorators/roles.decorator';
import { UserRole } from '../../shared/enums/user-role.enum';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto';
import { InitiatePaymentDto } from './dto/initiate-payment.dto';
import { PaymentsService } from './payments.service';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('providers')
  providers() {
    return this.paymentsService.getPaymentProviders();
  }

  @Post('initiate')
  @UseGuards(JwtAuthGuard)
  initiate(@CurrentUser() user: AuthenticatedUser, @Body() dto: InitiatePaymentDto) {
    return this.paymentsService.initiatePayment(user, dto);
  }

  @Get('transactions/:reference')
  @UseGuards(JwtAuthGuard)
  getTransaction(
    @CurrentUser() user: AuthenticatedUser,
    @Param('reference') reference: string,
  ) {
    return this.paymentsService.getTransactionByReference(user, reference);
  }

  @Get('transactions')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  listTransactions(@Query('provider') provider?: string, @Query('status') status?: string) {
    return this.paymentsService.listTransactions({ provider, status });
  }

  @Get('transactions-export')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async exportTransactions(@Res() response: Response) {
    const csv = await this.paymentsService.exportTransactionsCsv();
    response.setHeader('Content-Type', 'text/csv; charset=utf-8');
    response.setHeader('Content-Disposition', 'attachment; filename="paiements.csv"');
    response.send(csv);
  }

  @Patch('transactions/:reference/confirm')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  confirmTransaction(
    @CurrentUser() user: AuthenticatedUser,
    @Param('reference') reference: string,
    @Body() dto: ConfirmPaymentDto,
  ) {
    return this.paymentsService.confirmTransaction(reference, dto, user);
  }

  @Post('webhooks/:provider')
  handleWebhook(@Param('provider') provider: string, @Req() request: Request) {
    return this.paymentsService.handleWebhook(provider, request.body as unknown);
  }
}
