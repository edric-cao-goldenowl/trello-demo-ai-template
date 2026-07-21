import { Injectable } from '@nestjs/common';
import { Checklist, ChecklistItem } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import { NotFoundAppException } from '../common/exceptions/app.exception';
import { CreateChecklistDto } from './dto/create-checklist.dto';
import { UpdateChecklistDto } from './dto/update-checklist.dto';
import { CreateChecklistItemDto } from './dto/create-checklist-item.dto';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto';

export type ChecklistDetail = Checklist & { items: ChecklistItem[] };

@Injectable()
export class ChecklistsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async findAllForCard(userId: string, cardId: string): Promise<ChecklistDetail[]> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMember(userId, boardId);

    return this.prisma.checklist.findMany({
      where: { cardId, deletedAt: null },
      include: { items: { where: { deletedAt: null }, orderBy: { position: 'asc' } } },
      orderBy: { position: 'asc' },
    });
  }

  async create(userId: string, cardId: string, dto: CreateChecklistDto): Promise<ChecklistDetail> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    const maxPosition = await this.prisma.checklist.findFirst({
      where: { cardId, deletedAt: null },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = maxPosition ? maxPosition.position + 1 : 0;

    const checklist = await this.prisma.checklist.create({
      data: { cardId, title: dto.title, position },
    });
    return { ...checklist, items: [] };
  }

  async update(userId: string, id: string, dto: UpdateChecklistDto): Promise<Checklist> {
    const { boardId } = await this.permissions.resolveBoardIdFromChecklist(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.checklist.update({
      where: { id },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.position !== undefined ? { position: dto.position } : {}),
      },
    });
  }

  async remove(userId: string, id: string): Promise<Checklist> {
    const { boardId } = await this.permissions.resolveBoardIdFromChecklist(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const checklist = await tx.checklist.update({ where: { id }, data: { deletedAt: now } });
      await tx.checklistItem.updateMany({
        where: { checklistId: id, deletedAt: null },
        data: { deletedAt: now },
      });
      return checklist;
    });
  }

  async createItem(
    userId: string,
    checklistId: string,
    dto: CreateChecklistItemDto,
  ): Promise<ChecklistItem> {
    const { boardId } = await this.permissions.resolveBoardIdFromChecklist(checklistId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    const maxPosition = await this.prisma.checklistItem.findFirst({
      where: { checklistId, deletedAt: null },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = maxPosition ? maxPosition.position + 1 : 0;

    return this.prisma.checklistItem.create({ data: { checklistId, title: dto.title, position } });
  }

  async updateItem(
    userId: string,
    itemId: string,
    dto: UpdateChecklistItemDto,
  ): Promise<ChecklistItem> {
    const boardId = await this.permissions.resolveBoardIdFromChecklistItem(itemId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.checklistItem.update({
      where: { id: itemId },
      data: {
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.isDone !== undefined ? { isDone: dto.isDone } : {}),
        ...(dto.position !== undefined ? { position: dto.position } : {}),
      },
    });
  }

  async removeItem(userId: string, itemId: string): Promise<ChecklistItem> {
    const boardId = await this.permissions.resolveBoardIdFromChecklistItem(itemId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    const item = await this.prisma.checklistItem.findFirst({
      where: { id: itemId, deletedAt: null },
    });
    if (!item) {
      throw new NotFoundAppException('CHECKLIST_ITEM_NOT_FOUND', 'Checklist item not found');
    }

    return this.prisma.checklistItem.update({
      where: { id: itemId },
      data: { deletedAt: new Date() },
    });
  }
}
