import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Board, BoardMember } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { BoardDetail, BoardMemberWithUser, BoardsService } from './boards.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { UpdateBoardMemberDto } from './dto/update-board-member.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class BoardsController {
  constructor(private readonly boardsService: BoardsService) {}

  @Get('workspaces/:workspaceId/boards')
  findAllForWorkspace(
    @CurrentUser() user: AuthUser,
    @Param('workspaceId') workspaceId: string,
  ): Promise<Board[]> {
    return this.boardsService.findAllForWorkspace(user.id, workspaceId);
  }

  @Post('workspaces/:workspaceId/boards')
  create(
    @CurrentUser() user: AuthUser,
    @Param('workspaceId') workspaceId: string,
    @Body() dto: CreateBoardDto,
  ): Promise<Board> {
    return this.boardsService.create(user.id, workspaceId, dto);
  }

  @Get('boards/:id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<BoardDetail> {
    return this.boardsService.findOne(user.id, id);
  }

  @Patch('boards/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateBoardDto,
  ): Promise<Board> {
    return this.boardsService.update(user.id, id, dto);
  }

  @Delete('boards/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<Board> {
    return this.boardsService.remove(user.id, id);
  }

  @Get('boards/:id/members')
  listMembers(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
  ): Promise<BoardMemberWithUser[]> {
    return this.boardsService.listMembers(user.id, id);
  }

  @Patch('boards/:id/members/:userId')
  updateMember(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
    @Body() dto: UpdateBoardMemberDto,
  ): Promise<BoardMember> {
    return this.boardsService.updateMemberRole(user.id, id, targetUserId, dto.role);
  }

  @Delete('boards/:id/members/:userId')
  removeMember(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('userId') targetUserId: string,
  ): Promise<BoardMember> {
    return this.boardsService.removeMember(user.id, id, targetUserId);
  }
}
