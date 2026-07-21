import { Injectable } from '@nestjs/common';
import { BoardRole, WorkspaceRole } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { ForbiddenAppException, NotFoundAppException } from '../exceptions/app.exception';

const BOARD_ROLE_RANK: Record<BoardRole, number> = {
  VIEWER: 0,
  MEMBER: 1,
  ADMIN: 2,
  OWNER: 3,
};

export const BOARD_MEMBER_PLUS: BoardRole[] = [BoardRole.OWNER, BoardRole.ADMIN, BoardRole.MEMBER];
export const BOARD_OWNER_ADMIN: BoardRole[] = [BoardRole.OWNER, BoardRole.ADMIN];
export const BOARD_OWNER_ONLY: BoardRole[] = [BoardRole.OWNER];

@Injectable()
export class PermissionsService {
  constructor(private readonly prisma: PrismaService) {}

  boardRoleAtLeast(role: BoardRole, min: BoardRole): boolean {
    return BOARD_ROLE_RANK[role] >= BOARD_ROLE_RANK[min];
  }

  async getWorkspaceRole(userId: string, workspaceId: string): Promise<WorkspaceRole | null> {
    const membership = await this.prisma.workspaceMember.findFirst({
      where: { userId, workspaceId, deletedAt: null, workspace: { deletedAt: null } },
      select: { role: true },
    });
    return membership?.role ?? null;
  }

  async requireWorkspaceMember(userId: string, workspaceId: string): Promise<WorkspaceRole> {
    const role = await this.getWorkspaceRole(userId, workspaceId);
    if (!role) {
      throw new NotFoundAppException('WORKSPACE_NOT_FOUND', 'Workspace not found');
    }
    return role;
  }

  async requireWorkspaceOwner(userId: string, workspaceId: string): Promise<void> {
    const role = await this.requireWorkspaceMember(userId, workspaceId);
    if (role !== WorkspaceRole.OWNER) {
      throw new ForbiddenAppException('Only the workspace owner can perform this action');
    }
  }

  async getBoardRole(userId: string, boardId: string): Promise<BoardRole | null> {
    const membership = await this.prisma.boardMember.findFirst({
      where: { userId, boardId, deletedAt: null, board: { deletedAt: null } },
      select: { role: true },
    });
    return membership?.role ?? null;
  }

  async requireBoardMember(userId: string, boardId: string): Promise<BoardRole> {
    const role = await this.getBoardRole(userId, boardId);
    if (!role) {
      throw new NotFoundAppException('BOARD_NOT_FOUND', 'Board not found');
    }
    return role;
  }

  async requireBoardRole(
    userId: string,
    boardId: string,
    allowed: BoardRole[],
  ): Promise<BoardRole> {
    const role = await this.requireBoardMember(userId, boardId);
    if (!allowed.includes(role)) {
      throw new ForbiddenAppException(
        'You do not have permission to perform this action on this board',
      );
    }
    return role;
  }

  requireBoardMemberPlus(userId: string, boardId: string): Promise<BoardRole> {
    return this.requireBoardRole(userId, boardId, BOARD_MEMBER_PLUS);
  }

  requireBoardOwnerOrAdmin(userId: string, boardId: string): Promise<BoardRole> {
    return this.requireBoardRole(userId, boardId, BOARD_OWNER_ADMIN);
  }

  requireBoardOwner(userId: string, boardId: string): Promise<BoardRole> {
    return this.requireBoardRole(userId, boardId, BOARD_OWNER_ONLY);
  }

  async resolveBoardIdFromList(listId: string): Promise<string> {
    const list = await this.prisma.list.findFirst({
      where: { id: listId, deletedAt: null },
      select: { boardId: true },
    });
    if (!list) {
      throw new NotFoundAppException('LIST_NOT_FOUND', 'List not found');
    }
    return list.boardId;
  }

  async resolveBoardIdFromLabel(labelId: string): Promise<string> {
    const label = await this.prisma.label.findFirst({
      where: { id: labelId, deletedAt: null },
      select: { boardId: true },
    });
    if (!label) {
      throw new NotFoundAppException('LABEL_NOT_FOUND', 'Label not found');
    }
    return label.boardId;
  }

  async resolveBoardIdFromCard(cardId: string): Promise<string> {
    const card = await this.prisma.card.findFirst({
      where: { id: cardId, deletedAt: null },
      select: { list: { select: { boardId: true } } },
    });
    if (!card) {
      throw new NotFoundAppException('CARD_NOT_FOUND', 'Card not found');
    }
    return card.list.boardId;
  }

  async resolveBoardIdFromChecklist(
    checklistId: string,
  ): Promise<{ boardId: string; cardId: string }> {
    const checklist = await this.prisma.checklist.findFirst({
      where: { id: checklistId, deletedAt: null },
      select: { cardId: true, card: { select: { list: { select: { boardId: true } } } } },
    });
    if (!checklist) {
      throw new NotFoundAppException('CHECKLIST_NOT_FOUND', 'Checklist not found');
    }
    return { boardId: checklist.card.list.boardId, cardId: checklist.cardId };
  }

  async resolveBoardIdFromChecklistItem(itemId: string): Promise<string> {
    const item = await this.prisma.checklistItem.findFirst({
      where: { id: itemId, deletedAt: null },
      select: {
        checklist: { select: { card: { select: { list: { select: { boardId: true } } } } } },
      },
    });
    if (!item) {
      throw new NotFoundAppException('CHECKLIST_ITEM_NOT_FOUND', 'Checklist item not found');
    }
    return item.checklist.card.list.boardId;
  }

  async resolveBoardIdFromComment(commentId: string): Promise<string> {
    const comment = await this.prisma.comment.findFirst({
      where: { id: commentId, deletedAt: null },
      select: { card: { select: { list: { select: { boardId: true } } } } },
    });
    if (!comment) {
      throw new NotFoundAppException('COMMENT_NOT_FOUND', 'Comment not found');
    }
    return comment.card.list.boardId;
  }
}
