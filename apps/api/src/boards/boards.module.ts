import { Module } from '@nestjs/common';
import { BoardInvitesController } from './board-invites.controller';
import { BoardInvitesService } from './board-invites.service';
import { BoardsController } from './boards.controller';
import { BoardsService } from './boards.service';

@Module({
  controllers: [BoardsController, BoardInvitesController],
  providers: [BoardsService, BoardInvitesService],
  exports: [BoardsService, BoardInvitesService],
})
export class BoardsModule {}
