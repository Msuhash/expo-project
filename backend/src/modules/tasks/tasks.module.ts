import { Module } from '@nestjs/common';
import { TasksController } from './tasks/tasks.controller.js';
import { TasksService } from './tasks/tasks.service.js';
import { ChecklistsController } from './checklists/checklists.controller.js';
import { ChecklistsService } from './checklists/checklists.service.js';
import { CommentsController } from './comments/comments.controller.js';
import { CommentsService } from './comments/comments.service.js';

@Module({
  controllers: [TasksController, ChecklistsController, CommentsController],
  providers: [TasksService, ChecklistsService, CommentsService],
  exports: [TasksService, ChecklistsService, CommentsService],
})
export class TasksModule {}
