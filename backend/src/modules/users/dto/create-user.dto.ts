import { IsIn } from 'class-validator';

import { Role } from '../../../common/enums';
import { RegisterDto } from '../../auth/dto/register.dto';

export class CreateUserDto extends RegisterDto {
  @IsIn([Role.LEADER, Role.PILGRIM], {
    message: 'Role must be LEADER or PILGRIM',
  })
  role: Role.LEADER | Role.PILGRIM;
}