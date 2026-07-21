import { Injectable } from '@nestjs/common';
import { Card, CardAssignee, CardLabel } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import { BadRequestAppException, NotFoundAppException } from '../common/exceptions/app.exception';
import { BoardsService } from '../boards/boards.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';

const cardDetailInclude = {
  cardLabels: { include: { label: true } },
  assignees: { include: { user: { select: { id: true, email: true, name: true } } } },
} as const;

export type CardDetail = Card & {
  cardLabels: (CardLabel & { label: { id: string; name: string; color: string } })[];
  assignees: (CardAssignee & { user: { id: string; email: string; name: string } })[];
};

@Injectable()
export class CardsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
    private readonly boardsService: BoardsService,
  ) {}

  async findAllForList(userId: string, listId: string): Promise<CardDetail[]> {
    const boardId = await this.permissions.resolveBoardIdFromList(listId);
    await this.permissions.requireBoardMember(userId, boardId);

    return this.prisma.card.findMany({
      where: { listId, deletedAt: null },
      include: cardDetailInclude,
      orderBy: { position: 'asc' },
    });
  }

  async create(userId: string, listId: string, dto: CreateCardDto): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromList(listId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    const maxPositionCard = await this.prisma.card.findFirst({
      where: { listId, deletedAt: null },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = maxPositionCard ? maxPositionCard.position + 1 : 0;

    const card = await this.prisma.card.create({
      data: {
        listId,
        title: dto.title,
        description: dto.description ?? null,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        coverColor: dto.coverColor ?? null,
        position,
      },
    });
    return this.findOne(userId, card.id);
  }

  async findOne(userId: string, id: string): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(id);
    await this.permissions.requireBoardMember(userId, boardId);

    const card = await this.prisma.card.findFirst({
      where: { id, deletedAt: null },
      include: cardDetailInclude,
    });
    if (!card) {
      throw new NotFoundAppException('CARD_NOT_FOUND', 'Card not found');
    }
    return card;
  }

  async update(userId: string, id: string, dto: UpdateCardDto): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    if (dto.listId !== undefined) {
      const targetBoardId = await this.permissions.resolveBoardIdFromList(dto.listId);
      if (targetBoardId !== boardId) {
        throw new BadRequestAppException(
          'INVALID_LIST',
          'Target list must belong to the same board',
        );
      }
    }

    await this.prisma.card.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.dueDate !== undefined
          ? { dueDate: dto.dueDate ? new Date(dto.dueDate) : null }
          : {}),
        ...(dto.coverColor !== undefined ? { coverColor: dto.coverColor } : {}),
        ...(dto.listId !== undefined ? { listId: dto.listId } : {}),
        ...(dto.position !== undefined ? { position: dto.position } : {}),
      },
    });

    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string): Promise<Card> {
    const boardId = await this.permissions.resolveBoardIdFromCard(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.card.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async attachLabel(userId: string, cardId: string, labelId: string): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    const labelBoardId = await this.permissions.resolveBoardIdFromLabel(labelId);
    if (labelBoardId !== boardId) {
      throw new BadRequestAppException('INVALID_LABEL', 'Label must belong to the same board');
    }

    const existing = await this.prisma.cardLabel.findUnique({
      where: { cardId_labelId: { cardId, labelId } },
    });
    if (!existing) {
      await this.prisma.cardLabel.create({ data: { cardId, labelId } });
    }
    return this.findOne(userId, cardId);
  }

  async detachLabel(userId: string, cardId: string, labelId: string): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    await this.prisma.cardLabel.deleteMany({ where: { cardId, labelId } });
    return this.findOne(userId, cardId);
  }

  async attachAssignee(userId: string, cardId: string, assigneeId: string): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);
    await this.boardsService.assertBoardMember(boardId, assigneeId);

    const existing = await this.prisma.cardAssignee.findUnique({
      where: { cardId_userId: { cardId, userId: assigneeId } },
    });
    if (!existing) {
      await this.prisma.cardAssignee.create({ data: { cardId, userId: assigneeId } });
    }
    return this.findOne(userId, cardId);
  }

  async detachAssignee(userId: string, cardId: string, assigneeId: string): Promise<CardDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    await this.prisma.cardAssignee.deleteMany({ where: { cardId, userId: assigneeId } });
    return this.findOne(userId, cardId);
  }
}
