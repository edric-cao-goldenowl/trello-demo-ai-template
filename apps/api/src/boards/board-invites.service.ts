import { Injectable } from '@nestjs/common';
import { BoardInvite, BoardMember, BoardRole, InviteStatus } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import {
  BadRequestAppException,
  ForbiddenAppException,
  NotFoundAppException,
} from '../common/exceptions/app.exception';
import { AuthUser } from '../common/types/auth-user.type';
import { CreateBoardInviteDto } from './dto/create-board-invite.dto';

const INVITE_EXPIRY_DAYS = 7;

@Injectable()
export class BoardInvitesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async create(userId: string, boardId: string, dto: CreateBoardInviteDto): Promise<BoardInvite> {
    await this.permissions.requireBoardOwnerOrAdmin(userId, boardId);

    const token = randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + INVITE_EXPIRY_DAYS * 24 * 60 * 60 * 1000);

    return this.prisma.boardInvite.create({
      data: {
        boardId,
        email: dto.email.toLowerCase(),
        role: dto.role,
        token,
        status: InviteStatus.PENDING,
        invitedById: userId,
        expiresAt,
      },
    });
  }

  async findAllForBoard(userId: string, boardId: string): Promise<BoardInvite[]> {
    await this.permissions.requireBoardOwnerOrAdmin(userId, boardId);
    return this.prisma.boardInvite.findMany({
      where: { boardId, deletedAt: null },
      orderBy: { createdAt: 'desc' },
    });
  }

  async revoke(userId: string, boardId: string, inviteId: string): Promise<BoardInvite> {
    await this.permissions.requireBoardOwnerOrAdmin(userId, boardId);

    const invite = await this.prisma.boardInvite.findFirst({
      where: { id: inviteId, boardId, deletedAt: null },
    });
    if (!invite) {
      throw new NotFoundAppException('INVITE_NOT_FOUND', 'Invite not found');
    }

    return this.prisma.boardInvite.update({
      where: { id: invite.id },
      data: { status: InviteStatus.REVOKED, deletedAt: new Date() },
    });
  }

  async accept(user: AuthUser, token: string): Promise<BoardMember> {
    const invite = await this.prisma.boardInvite.findFirst({
      where: { token, deletedAt: null },
    });
    if (!invite) {
      throw new NotFoundAppException('INVITE_NOT_FOUND', 'Invite not found');
    }
    if (invite.status !== InviteStatus.PENDING) {
      throw new BadRequestAppException('INVITE_EXPIRED', 'This invite is no longer valid');
    }
    if (invite.expiresAt.getTime() < Date.now()) {
      throw new BadRequestAppException('INVITE_EXPIRED', 'This invite has expired');
    }
    if (invite.email !== user.email.toLowerCase()) {
      throw new ForbiddenAppException('This invite was sent to a different email address');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.boardInvite.update({
        where: { id: invite.id },
        data: { status: InviteStatus.ACCEPTED },
      });

      const existing = await tx.boardMember.findFirst({
        where: { boardId: invite.boardId, userId: user.id },
      });

      if (existing) {
        return tx.boardMember.update({
          where: { id: existing.id },
          data: { role: invite.role, deletedAt: null },
        });
      }

      return tx.boardMember.create({
        data: {
          boardId: invite.boardId,
          userId: user.id,
          role: invite.role === BoardRole.OWNER ? BoardRole.MEMBER : invite.role,
        },
      });
    });
  }
}
