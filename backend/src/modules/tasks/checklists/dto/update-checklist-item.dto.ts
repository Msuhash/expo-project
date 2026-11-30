import { PartialType } from '@nestjs/mapped-types';
import { CreateChecklistItemDto } from './create-checklist-item.dto.js';
import { IsBoolean, IsOptional } from 'class-validator';

export class UpdateChecklistItemDto extends PartialType(CreateChecklistItemDto) {
  @IsOptional()
  @IsBoolean({ message: 'isCompleted must be a boolean' })
  isCompleted?: boolean;
}
