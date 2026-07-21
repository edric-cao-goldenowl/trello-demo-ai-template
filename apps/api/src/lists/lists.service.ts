import { Injectable } from '@nestjs/common';
import { List } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import { NotFoundAppException } from '../common/exceptions/app.exception';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';

@Injectable()
export class ListsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async findAllForBoard(userId: string, boardId: string): Promise<List[]> {
    await this.permissions.requireBoardMember(userId, boardId);
    return this.prisma.list.findMany({
      where: { boardId, deletedAt: null },
      orderBy: { position: 'asc' },
    });
  }

  async create(userId: string, boardId: string, dto: CreateListDto): Promise<List> {
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    const maxPositionList = await this.prisma.list.findFirst({
      where: { boardId, deletedAt: null },
      orderBy: { position: 'desc' },
      select: { position: true },
    });
    const position = maxPositionList ? maxPositionList.position + 1 : 0;

    return this.prisma.list.create({ data: { boardId, name: dto.name, position } });
  }

  async update(userId: string, id: string, dto: UpdateListDto): Promise<List> {
    const boardId = await this.permissions.resolveBoardIdFromList(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.list.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.position !== undefined ? { position: dto.position } : {}),
      },
    });
  }

  async remove(userId: string, id: string): Promise<List> {
    const boardId = await this.permissions.resolveBoardIdFromList(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const list = await tx.list.findFirst({ where: { id, deletedAt: null } });
      if (!list) {
        throw new NotFoundAppException('LIST_NOT_FOUND', 'List not found');
      }
      const updated = await tx.list.update({ where: { id }, data: { deletedAt: now } });
      await tx.card.updateMany({
        where: { listId: id, deletedAt: null },
        data: { deletedAt: now },
      });
      return updated;
    });
  }
}
