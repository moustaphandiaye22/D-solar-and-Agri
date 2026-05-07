import { IsBoolean, IsEnum, IsOptional } from 'class-validator';
import { UserRole } from '../../../shared/enums/user-role.enum';

export class AdminUpdateUserDto {
  @IsOptional()
  @IsEnum(UserRole, { message: 'Le rôle utilisateur est invalide.' })
  role?: UserRole;

  @IsOptional()
  @IsBoolean({ message: "Le statut d'activation doit être un booléen." })
  isActive?: boolean;
}
