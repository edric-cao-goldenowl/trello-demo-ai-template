import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Comment } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/types/auth-user.type';
import { CommentWithAuthor, CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';

@Controller()
@UseGuards(JwtAuthGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get('cards/:cardId/comments')
  findAllForCard(
    @CurrentUser() user: AuthUser,
    @Param('cardId') cardId: string,
  ): Promise<CommentWithAuthor[]> {
    return this.commentsService.findAllForCard(user.id, cardId);
  }

  @Post('cards/:cardId/comments')
  create(
    @CurrentUser() user: AuthUser,
    @Param('cardId') cardId: string,
    @Body() dto: CreateCommentDto,
  ): Promise<CommentWithAuthor> {
    return this.commentsService.create(user.id, cardId, dto);
  }

  @Patch('comments/:id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateCommentDto,
  ): Promise<CommentWithAuthor> {
    return this.commentsService.update(user.id, id, dto);
  }

  @Delete('comments/:id')
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<Comment> {
    return this.commentsService.remove(user.id, id);
  }
}
