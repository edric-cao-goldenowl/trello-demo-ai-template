import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Card } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { CardDetail, CardsService } from './cards.service';
import { CreateCardDto } from './dto/create-card.dto';
import { UpdateCardDto } from './dto/update-card.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class CardsController {
  constructor(private readonly cardsService: CardsService) {}

  @Get('lists/:listId/cards')
  findAllForList(
    @CurrentUser() user: AuthUser,
    @Param('listId') listId: string,
  ): Promise<CardDetail[]> {
    return this.cardsService.findAllForList(user.id, listId);
  }

  @Post('lists/:listId/cards')
  create(
    @CurrentUser() user: AuthUser,
    @Param('listId') listId: string,
    @Body() dto: CreateCardDto,
  ): Promise<CardDetail> {
    return this.cardsService.create(user.id, listId, dto);
  }

  @Get('cards/:id')
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<CardDetail> {
    return this.cardsService.findOne(user.id, id);
  }

  @Patch('cards/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateCardDto,
  ): Promise<CardDetail> {
    return this.cardsService.update(user.id, id, dto);
  }

  @Delete('cards/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<Card> {
    return this.cardsService.remove(user.id, id);
  }

  @Post('cards/:id/labels/:labelId')
  attachLabel(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('labelId') labelId: string,
  ): Promise<CardDetail> {
    return this.cardsService.attachLabel(user.id, id, labelId);
  }

  @Delete('cards/:id/labels/:labelId')
  detachLabel(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('labelId') labelId: string,
  ): Promise<CardDetail> {
    return this.cardsService.detachLabel(user.id, id, labelId);
  }

  @Post('cards/:id/assignees/:userId')
  attachAssignee(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('userId') assigneeId: string,
  ): Promise<CardDetail> {
    return this.cardsService.attachAssignee(user.id, id, assigneeId);
  }

  @Delete('cards/:id/assignees/:userId')
  detachAssignee(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Param('userId') assigneeId: string,
  ): Promise<CardDetail> {
    return this.cardsService.detachAssignee(user.id, id, assigneeId);
  }
}
