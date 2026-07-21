import { Injectable } from '@nestjs/common';
import { Comment } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PermissionsService } from '../common/permissions/permissions.service';
import { ForbiddenAppException, NotFoundAppException } from '../common/exceptions/app.exception';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

export type CommentWithAuthor = Comment & { author: { id: string; email: string; name: string } };

const commentInclude = { author: { select: { id: true, email: true, name: true } } } as const;

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly permissions: PermissionsService,
  ) {}

  async findAllForCard(userId: string, cardId: string): Promise<CommentWithAuthor[]> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMember(userId, boardId);

    return this.prisma.comment.findMany({
      where: { cardId, deletedAt: null },
      include: commentInclude,
      orderBy: { createdAt: 'asc' },
    });
  }

  async create(userId: string, cardId: string, dto: CreateCommentDto): Promise<CommentWithAuthor> {
    const boardId = await this.permissions.resolveBoardIdFromCard(cardId);
    await this.permissions.requireBoardMemberPlus(userId, boardId);

    return this.prisma.comment.create({
      data: { cardId, authorId: userId, body: dto.body },
      include: commentInclude,
    });
  }

  private async findOwned(userId: string, id: string): Promise<Comment> {
    const comment = await this.prisma.comment.findFirst({ where: { id, deletedAt: null } });
    if (!comment) {
      throw new NotFoundAppException('COMMENT_NOT_FOUND', 'Comment not found');
    }
    if (comment.authorId !== userId) {
      throw new ForbiddenAppException('Only the comment author can perform this action');
    }
    return comment;
  }

  async update(userId: string, id: string, dto: UpdateCommentDto): Promise<CommentWithAuthor> {
    await this.findOwned(userId, id);
    return this.prisma.comment.update({
      where: { id },
      data: { body: dto.body },
      include: commentInclude,
    });
  }

  async remove(userId: string, id: string): Promise<Comment> {
    await this.findOwned(userId, id);
    return this.prisma.comment.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
