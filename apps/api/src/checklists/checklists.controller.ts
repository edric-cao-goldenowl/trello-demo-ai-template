import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Checklist, ChecklistItem } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { ChecklistDetail, ChecklistsService } from './checklists.service';
import { CreateChecklistDto } from './dto/create-checklist.dto';
import { UpdateChecklistDto } from './dto/update-checklist.dto';
import { CreateChecklistItemDto } from './dto/create-checklist-item.dto';
import { UpdateChecklistItemDto } from './dto/update-checklist-item.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class ChecklistsController {
  constructor(private readonly checklistsService: ChecklistsService) {}

  @Get('cards/:cardId/checklists')
  findAllForCard(
    @CurrentUser() user: AuthUser,
    @Param('cardId') cardId: string,
  ): Promise<ChecklistDetail[]> {
    return this.checklistsService.findAllForCard(user.id, cardId);
  }

  @Post('cards/:cardId/checklists')
  create(
    @CurrentUser() user: AuthUser,
    @Param('cardId') cardId: string,
    @Body() dto: CreateChecklistDto,
  ): Promise<ChecklistDetail> {
    return this.checklistsService.create(user.id, cardId, dto);
  }

  @Patch('checklists/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateChecklistDto,
  ): Promise<Checklist> {
    return this.checklistsService.update(user.id, id, dto);
  }

  @Delete('checklists/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<Checklist> {
    return this.checklistsService.remove(user.id, id);
  }

  @Post('checklists/:id/items')
  createItem(
    @CurrentUser() user: AuthUser,
    @Param('id') checklistId: string,
    @Body() dto: CreateChecklistItemDto,
  ): Promise<ChecklistItem> {
    return this.checklistsService.createItem(user.id, checklistId, dto);
  }

  @Patch('checklist-items/:id')
  updateItem(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateChecklistItemDto,
  ): Promise<ChecklistItem> {
    return this.checklistsService.updateItem(user.id, id, dto);
  }

  @Delete('checklist-items/:id')
  removeItem(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<ChecklistItem> {
    return this.checklistsService.removeItem(user.id, id);
  }
}
