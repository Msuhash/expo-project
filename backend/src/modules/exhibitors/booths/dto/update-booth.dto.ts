import { PartialType } from '@nestjs/mapped-types';
import { CreateBoothDto } from './create-booth.dto.js';

export class UpdateBoothDto extends PartialType(CreateBoothDto) {}
