import { BoardRole } from '@prisma/client';

export const ASSIGNABLE_BOARD_ROLES = [
  BoardRole.ADMIN,
  BoardRole.MEMBER,
  BoardRole.VIEWER,
] as const;
export type AssignableBoardRole = (typeof ASSIGNABLE_BOARD_ROLES)[number];
