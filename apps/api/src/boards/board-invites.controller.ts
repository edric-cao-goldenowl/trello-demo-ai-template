import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { BoardInvite, BoardMember } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { BoardInvitesService } from './board-invites.service';
import { CreateBoardInviteDto } from './dto/create-board-invite.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class BoardInvitesController {
  constructor(private readonly boardInvitesService: BoardInvitesService) {}

  @Post('boards/:id/invites')
  create(
    @CurrentUser() user: AuthUser,
    @Param('id') boardId: string,
    @Body() dto: CreateBoardInviteDto,
  ): Promise<BoardInvite> {
    return this.boardInvitesService.create(user.id, boardId, dto);
  }

  @Get('boards/:id/invites')
  findAll(@CurrentUser() user: AuthUser, @Param('id') boardId: string): Promise<BoardInvite[]> {
    return this.boardInvitesService.findAllForBoard(user.id, boardId);
  }

  @Delete('boards/:id/invites/:inviteId')
  revoke(
    @CurrentUser() user: AuthUser,
    @Param('id') boardId: string,
    @Param('inviteId') inviteId: string,
  ): Promise<BoardInvite> {
    return this.boardInvitesService.revoke(user.id, boardId, inviteId);
  }

  @Post('invites/:token/accept')
  accept(@CurrentUser() user: AuthUser, @Param('token') token: string): Promise<BoardMember> {
    return this.boardInvitesService.accept(user, token);
  }
}
