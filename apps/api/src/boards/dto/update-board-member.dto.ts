import { IsIn } from 'class-validator';
import { ASSIGNABLE_BOARD_ROLES, AssignableBoardRole } from './assignable-board-role';

export class UpdateBoardMemberDto {
  @IsIn(ASSIGNABLE_BOARD_ROLES)
  role!: AssignableBoardRole;
}
