import { IsEmail, IsIn } from 'class-validator';
import { ASSIGNABLE_BOARD_ROLES, AssignableBoardRole } from './assignable-board-role';

export class CreateBoardInviteDto {
  @IsEmail()
  email!: string;

  @IsIn(ASSIGNABLE_BOARD_ROLES)
  role!: AssignableBoardRole;
}
