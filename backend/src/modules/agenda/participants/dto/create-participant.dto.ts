import { IsNotEmpty, IsString, MinLength, MaxLength, IsOptional, IsEnum } from "class-validator";
import { ParticipantRole, SessionStatus, SessionType } from "../../../../generated/prisma/enums.js";
import { Transform } from "class-transformer";

export class CreateParticipantDto {
    
    @IsString({message: 'the name must be a string'})
    @IsNotEmpty({message: 'the name is required'})
    @MinLength(3,{message: 'the name must have minimum 3 characters'})
    @MaxLength(100, {message: 'the name must not exceed 100 characters'})
    @Transform(({value}) => typeof value === 'string' ? value.trim() : value)
    name: string;

    @IsString({message: 'the organization must be a string'})
    @IsOptional({message: 'the organization is optional'})
    @MinLength(3,{message:'the organization name must have minimum 3 characters'})
    @MaxLength(200, {message: 'the organization name must not exceed 200 characters'})
    @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
    })
    organization?: string;
    

    @IsString({message: 'the bio must be a string'})
    @IsOptional({message: 'the bio is optional'})
    @MaxLength(1000, {message: 'the bio must not exceed 1000 characters'})
    @Transform(({ value }) => {
    if (typeof value !== 'string') return value;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
    })
    bio?: string;
    

    @IsEnum(ParticipantRole, {message: 'Participant role must be one of: Speaker, Presenter, Panelist, Moderator'})
    @IsOptional()
    participantRole?: ParticipantRole
}


export class ParticipantSessionSummaryDto {
    id: string;
    title: string;
    description?: string | null;
    startAt: Date;
    endAt: Date;
    status: SessionStatus;
    type: SessionType;
}

export class ParticipantResponseDto {
    id: string;
    sessionId: string;
    name:string;
    organization?: string | null;
    bio?:string | null;
    participantRole: ParticipantRole;
    createdAt: Date;
    updatedAt: Date;
    session?: ParticipantSessionSummaryDto;
}