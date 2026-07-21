import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { BoardsModule } from './boards/boards.module';
import { CardsModule } from './cards/cards.module';
import { ChecklistsModule } from './checklists/checklists.module';
import { CommentsModule } from './comments/comments.module';
import { PermissionsModule } from './common/permissions/permissions.module';
import { HealthController } from './health/health.controller';
import { LabelsModule } from './labels/labels.module';
import { ListsModule } from './lists/lists.module';
import { PrismaModule } from './prisma/prisma.module';
import { WorkspacesModule } from './workspaces/workspaces.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    PermissionsModule,
    AuthModule,
    WorkspacesModule,
    BoardsModule,
    ListsModule,
    LabelsModule,
    CardsModule,
    ChecklistsModule,
    CommentsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
