import { Body, Controller, Get, Param, Patch, Query, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import { Roles } from '../../shared/decorators/roles.decorator';
import { UserRole } from '../../shared/enums/user-role.enum';
import { JwtAuthGuard } from '../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../shared/guards/roles.guard';
import { PaginationQueryDto } from '../../shared/pagination/pagination-query.dto';
import { UpdateAddressesDto } from './dto/update-addresses.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AdminUpdateUserDto } from './dto/admin-update-user.dto';
import { UsersService } from './users.service';
import { AuthenticatedUser } from '../../shared/interfaces/authenticated-user.interface';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async findAll(@Query() query: PaginationQueryDto) {
    const result = await this.usersService.findAll(query.page, query.limit);
    return {
      ...result,
      data: result.data.map((user) => this.usersService.sanitize(user)),
    };
  }

  @Patch(':id/admin')
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  async adminUpdateUser(
    @Param('id') id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: AdminUpdateUserDto,
  ) {
    return this.usersService.adminUpdateUser(id, dto, user.sub);
  }

  @Get('me')
  me(@CurrentUser() user: { sub: string }) {
    return this.usersService.findById(user.sub);
  }

  @Patch('me')
  async updateProfile(
    @CurrentUser() user: { sub: string },
    @Body() dto: UpdateProfileDto,
  ) {
    const updated = await this.usersService.updateProfile(user.sub, dto);
    return this.usersService.sanitize(updated);
  }

  @Patch('me/addresses')
  async updateAddresses(
    @CurrentUser() user: { sub: string },
    @Body() dto: UpdateAddressesDto,
  ) {
    return this.usersService.updateAddresses(user.sub, dto.addresses);
  }
}
