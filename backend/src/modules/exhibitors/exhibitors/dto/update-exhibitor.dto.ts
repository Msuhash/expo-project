import { PartialType } from '@nestjs/mapped-types';
import { CreateExhibitorDto } from './create-exhibitor.dto.js';

export class UpdateExhibitorDto extends PartialType(CreateExhibitorDto) {}
