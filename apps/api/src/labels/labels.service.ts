import { Injectable } from '@nestjs/common';
import { Label } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';

@Injectable()
export class LabelsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async findAllForBoard(userId: string, boardId: string): Promise<Label[]> {
    await this.permissions.requireBoardMember(userId, boardId);
    return this.prisma.label.findMany({
      where: { boardId, deletedAt: null },
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(userId: string, boardId: string, dto: CreateLabelDto): Promise<Label> {
    await this.permissions.requireBoardMemberPlus(userId, boardId);
    return this.prisma.label.create({ data: { boardId, name: dto.name, color: dto.color } });
  }

  async update(userId: string, id: string, dto: UpdateLabelDto): Promise<Label> {
    const boardId = await this.permissions.resolveBoardIdFromLabel(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.label.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.color !== undefined ? { color: dto.color } : {}),
      },
    });
  }

  async remove(userId: string, id: string): Promise<Label> {
    const boardId = await this.permissions.resolveBoardIdFromLabel(id);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.label.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
