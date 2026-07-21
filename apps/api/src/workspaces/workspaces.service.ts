import { Injectable } from '@nestjs/common';
import { Workspace, WorkspaceRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import { NotFoundAppException } from '../common/exceptions/app.exception';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';

@Injectable()
export class WorkspacesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async create(userId: string, dto: CreateWorkspaceDto): Promise<Workspace> {
    return this.prisma.$transaction(async (tx) => {
      const workspace = await tx.workspace.create({
        data: { name: dto.name, description: dto.description ?? null },
      });
      await tx.workspaceMember.create({
        data: { workspaceId: workspace.id, userId, role: WorkspaceRole.OWNER },
      });
      return workspace;
    });
  }

  async findAllForUser(userId: string): Promise<Workspace[]> {
    return this.prisma.workspace.findMany({
      where: {
        deletedAt: null,
        members: { some: { userId, deletedAt: null } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(userId: string, id: string): Promise<Workspace> {
    await this.permissions.requireWorkspaceMember(userId, id);
    const workspace = await this.prisma.workspace.findFirst({ where: { id, deletedAt: null } });
    if (!workspace) {
      throw new NotFoundAppException('WORKSPACE_NOT_FOUND', 'Workspace not found');
    }
    return workspace;
  }

  async update(userId: string, id: string, dto: UpdateWorkspaceDto): Promise<Workspace> {
    await this.permissions.requireWorkspaceOwner(userId, id);
    return this.prisma.workspace.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
      },
    });
  }

  async remove(userId: string, id: string): Promise<Workspace> {
    await this.permissions.requireWorkspaceOwner(userId, id);

    return this.prisma.$transaction(async (tx) => {
      const now = new Date();
      const workspace = await tx.workspace.update({ where: { id }, data: { deletedAt: now } });

      const boards = await tx.board.findMany({
        where: { workspaceId: id, deletedAt: null },
        select: { id: true },
      });
      const boardIds = boards.map((board) => board.id);
      if (boardIds.length > 0) {
        await tx.board.updateMany({
          where: { id: { in: boardIds } },
          data: { deletedAt: now },
        });

        const lists = await tx.list.findMany({
          where: { boardId: { in: boardIds }, deletedAt: null },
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
      }

      return workspace;
    });
  }
}
