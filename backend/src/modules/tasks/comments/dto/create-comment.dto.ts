import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateCommentDto {
  @IsNotEmpty({ message: 'Comment cannot be empty' })
  @IsString({ message: 'Comment must be a string' })
  @MinLength(1, { message: 'Comment must be at least 1 character long' })
  @MaxLength(2000, { message: 'Comment cannot exceed 2000 characters' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  comment: string;
}

export class CommentAuthorSummaryDto {
  id: string;
  username: string;
  displayName: string | null;
}

export class CommentResponseDto {
  id: string;
  taskId: string;
  authorId: string;
  comment: string;
  createdAt: Date;
  updatedAt: Date;
  author?: CommentAuthorSummaryDto;
}
