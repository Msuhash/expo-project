import { IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator";
import { SessionStatus, SessionType } from "../../../../generated/prisma/enums.js";
import { Transform } from "class-transformer";

export class QuerySessionsDto {
    
    @IsOptional()
    @IsString({ message: 'Stage ID must be a string' })
    stageId?: string;   

    @IsOptional()
    @IsEnum(SessionType, {message: 'the type must be one of the Presentation, Speech, Panel and Demonstration'})
    type: SessionType;
    
    @IsOptional()
    @IsEnum(SessionStatus, {message: 'the status must be one of the Scheduled,Completed,Cancelled'})
    status?: SessionStatus;

    @IsOptional()
    @IsString({message: 'search must be string'})
    @MaxLength(100, { message: 'Search query cannot exceed 100 characters' })
    @Transform(({ value }) => {
        if (typeof value !== 'string') return value;
        const trimmed = value.trim();
        return trimmed === '' ? undefined : trimmed;
    })
    search?: string;
}
