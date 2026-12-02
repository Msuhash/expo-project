import {
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateMessageDto {

    @IsNotEmpty({ message: 'Message content cannot be empty' })
    @IsString({ message: 'Message content must be a string' })
    @MinLength(1, { message: 'Message content must be at least 1 character long' })
    @MaxLength(2000, { message: 'Message content cannot exceed 2000 characters' })
    @Transform(({value}) => (typeof value === 'string' ? value.trim() : value))
    content: string
}


export class SenderDto {
    id:string;
    username: string;
    displayName: string | null;
}

export class MessageResponseDto {
    id: string;
    expoId: string;
    senderId: string;
    content: string;
    createdAt: Date;
    updatedAt: Date;
    sender?: SenderDto;
}