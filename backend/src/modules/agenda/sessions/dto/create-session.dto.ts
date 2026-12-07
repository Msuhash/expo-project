import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength, IsDate, MinLength } from "class-validator";
import { Transform, Type } from "class-transformer";
import { ParticipantRole, SessionStatus, SessionType } from "../../../../generated/prisma/enums.js";

export class CreateSessionDto {

    @IsNotEmpty({ message: 'Stage ID is required' })
    @IsString({ message: 'Stage ID must be a string' })
    stageId: string;

    @IsString({message: 'Title must be a string'})
    @IsNotEmpty({message: 'Title is required'})
    @MinLength(2, { message: 'Title must be at least 2 characters long' })
    @MaxLength(150, {message: 'Title must be at most 150 characters long'})
    @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
    title: string;

    @IsOptional()
    @IsString({message: 'the description must be string'})
    @MaxLength(2000, {message: 'the description must be at most 2000 characters long'})
    @Transform(({value}) => {
        if (typeof value !== 'string') return value
        const trimmed = value.trim();
        return trimmed === '' ? undefined : trimmed
    })
    description?: string;

    @IsNotEmpty()
    @IsEnum(SessionType, {message: 'the type must be one of the Presentation, Speech, Panel and Demonstration'})
    type: SessionType;

    @IsOptional()
    @IsEnum(SessionStatus, {message: 'the status must be one of the Scheduled,Completed,Cancelled'})
    status?: SessionStatus;
    
    @IsNotEmpty({message: 'Start time is required'})
    @Type(()=> Date)
    @IsDate({ message: 'Start time must be a valid date' })
    startAt: Date;
    
    @IsNotEmpty({message: 'End time is required'})
    @Type(()=> Date)
    @IsDate({ message: 'End time must be a valid date' })
    endAt: Date;
}

export class SessionStageResponseDto {
    id: string;
    expoId: string;
    name: string;
    description?: string | null;
    capacity?: number | null;
}

export class SessionCreatorResponseDto {
    id: string;
    username: string;
    displayName?: string | null
}

export class SessionParticipantResponseDto {
    id: string;
    sessionId: string;
    name: string;
    organization?: string | null;
    participantRole: ParticipantRole;
}

export class SessionResponseDto {
    id: string;
    expoId: string;
    stageId: string;
    createdById: string;
    title: string;
    description?: string | null;
    type: SessionType;
    status: SessionStatus;
    startAt: Date;
    endAt: Date;
    createdAt: Date;
    updatedAt: Date;
    stage?: SessionStageResponseDto;
    createdBy?: SessionCreatorResponseDto;
    participants?: SessionParticipantResponseDto[];
    
}
