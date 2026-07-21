import { Injectable } from '@nestjs/common';
import {
  Board,
  BoardMember,
  BoardRole,
  Card,
  CardAssignee,
  CardLabel,
  Label,
  List,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import {
  BadRequestAppException,
  ForbiddenAppException,
  NotFoundAppException,
} from '../common/exceptions/app.exception';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';

const DEFAULT_LIST_NAMES = ['To Do', 'Doing', 'Done'];

export interface BoardMemberWithUser extends BoardMember {
  user: { id: string; email: string; name: string };
}

export type BoardCardDetail = Card & {
  cardLabels: (CardLabel & { label: Label })[];
  assignees: (CardAssignee & { user: { id: string; email: string; name: string } })[];
};

export type BoardListDetail = List & { cards: BoardCardDetail[] };

export type BoardDetail = Board & { lists: BoardListDetail[] };

const boardDetailInclude = {
  lists: {
    where: { deletedAt: null },
    orderBy: { position: 'asc' as const },
    include: {
      cards: {
        where: { deletedAt: null },
        orderBy: { position: 'asc' as const },
        include: {
          cardLabels: { include: { label: true } },
          assignees: { include: { user: { select: { id: true, email: true, name: true } } } },
        },
      },
    },
  },
} as const;

@Injectable()
export class BoardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async create(userId: string, workspaceId: string, dto: CreateBoardDto): Promise<Board> {
    await this.permissions.requireWorkspaceMember(userId, workspaceId);

    return this.prisma.$transaction(async (tx) => {
      const board = await tx.board.create({
        data: { workspaceId, name: dto.name, description: dto.description ?? null },
      });
      await tx.boardMember.create({
        data: { boardId: board.id, userId, role: BoardRole.OWNER },
      });
      await tx.list.createMany({
        data: DEFAULT_LIST_NAMES.map((name, index) => ({
          boardId: board.id,
          name,
          position: index,
        })),
      });
      return board;
    });
  }

  async findAllForWorkspace(userId: string, workspaceId: string): Promise<Board[]> {
    await this.permissions.requireWorkspaceMember(userId, workspaceId);
    return this.prisma.board.findMany({
      where: { workspaceId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string): Promise<BoardDetail> {
    await this.permissions.requireBoardMember(userId, id);
    const board = await this.prisma.board.findFirst({
      where: { id, deletedAt: null },
      include: boardDetailInclude,
    });
    if (!board) {
      throw new NotFoundAppException('BOARD_NOT_FOUND', 'Board not found');
    }
    return board;
  }

  async update(userId: string, id: string, dto: UpdateBoardDto): Promise<Board> {
    await this.permissions.requireBoardOwner(userId, id);
    return this.prisma.board.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
      },
    });
  }

  async remove(userId: string, id: string): Promise<Board> {
    await this.permissions.requireBoardOwner(userId, id);

    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const board = await tx.board.update({ where: { id }, data: { deletedAt: now } });

      const lists = await tx.list.findMany({
        where: { boardId: id, deletedAt: null },
        select: { id: true },
      });
      const listIds = lists.map((list) => list.id);
      if (listIds.length > 0) {
        await tx.list.updateMany({ where: { id: { in: listIds } }, data: { deletedAt: now } });
        await tx.card.updateMany({
          where: { listId: { in: listIds }, deletedAt: null },
          data: { deletedAt: now },
        });
      }

      return board;
    });
  }

  async listMembers(userId: string, boardId: string): Promise<BoardMemberWithUser[]> {
    await this.permissions.requireBoardMember(userId, boardId);
    return this.prisma.boardMember.findMany({
      where: { boardId, deletedAt: null },
      include: { user: { select: { id: true, email: true, name: true } } },
      orderBy: { createdAt: 'asc' },
    });
  }

  async updateMemberRole(
    userId: string,
    boardId: string,
    targetUserId: string,
    role: BoardRole,
  ): Promise<BoardMember> {
    await this.permissions.requireBoardOwnerOrAdmin(userId, boardId);

    const target = await this.prisma.boardMember.findFirst({
      where: { boardId, userId: targetUserId, deletedAt: null },
    });
    if (!target) {
      throw new NotFoundAppException('BOARD_MEMBER_NOT_FOUND', 'Board member not found');
    }
    if (target.role === BoardRole.OWNER) {
      throw new ForbiddenAppException('Cannot change the role of the board owner');
    }

    return this.prisma.boardMember.update({ where: { id: target.id }, data: { role } });
  }

  async removeMember(userId: string, boardId: string, targetUserId: string): Promise<BoardMember> {
    await this.permissions.requireBoardOwnerOrAdmin(userId, boardId);

    const target = await this.prisma.boardMember.findFirst({
      where: { boardId, userId: targetUserId, deletedAt: null },
    });
    if (!target) {
      throw new NotFoundAppException('BOARD_MEMBER_NOT_FOUND', 'Board member not found');
    }
    if (target.role === BoardRole.OWNER) {
      throw new ForbiddenAppException('Cannot remove the board owner');
    }

    return this.prisma.boardMember.update({
      where: { id: target.id },
      data: { deletedAt: new Date() },
    });
  }

  async assertBoardMember(boardId: string, userId: string): Promise<void> {
    const membership = await this.prisma.boardMember.findFirst({
      where: { boardId, userId, deletedAt: null },
    });
    if (!membership) {
      throw new BadRequestAppException('INVALID_ASSIGNEE', 'User is not a member of this board');
    }
  }
}
