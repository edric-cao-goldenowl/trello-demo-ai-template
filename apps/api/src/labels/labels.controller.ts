import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Label } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { CreateLabelDto } from './dto/create-label.dto';
import { UpdateLabelDto } from './dto/update-label.dto';
import { LabelsService } from './labels.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Get('boards/:boardId/labels')
  findAllForBoard(
    @CurrentUser() user: AuthUser,
    @Param('boardId') boardId: string,
  ): Promise<Label[]> {
    return this.labelsService.findAllForBoard(user.id, boardId);
  }

  @Post('boards/:boardId/labels')
  create(
    @CurrentUser() user: AuthUser,
    @Param('boardId') boardId: string,
    @Body() dto: CreateLabelDto,
  ): Promise<Label> {
    return this.labelsService.create(user.id, boardId, dto);
  }

  @Patch('labels/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateLabelDto,
  ): Promise<Label> {
    return this.labelsService.update(user.id, id, dto);
  }

  @Delete('labels/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<Label> {
    return this.labelsService.remove(user.id, id);
  }
}
