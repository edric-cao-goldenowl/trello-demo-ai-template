import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { List } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { CreateListDto } from './dto/create-list.dto';
import { UpdateListDto } from './dto/update-list.dto';
import { ListsService } from './lists.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Get('boards/:boardId/lists')
  findAllForBoard(
    @CurrentUser() user: AuthUser,
    @Param('boardId') boardId: string,
  ): Promise<List[]> {
    return this.listsService.findAllForBoard(user.id, boardId);
  }

  @Post('boards/:boardId/lists')
  create(
    @CurrentUser() user: AuthUser,
    @Param('boardId') boardId: string,
    @Body() dto: CreateListDto,
  ): Promise<List> {
    return this.listsService.create(user.id, boardId, dto);
  }

  @Patch('lists/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateListDto,
  ): Promise<List> {
    return this.listsService.update(user.id, id, dto);
  }

  @Delete('lists/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<List> {
    return this.listsService.remove(user.id, id);
  }
}
