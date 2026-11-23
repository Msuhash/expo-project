import { IsNotEmpty, IsString } from 'class-validator';
import { AllocationStatus } from '../../../../generated/prisma/enums.js';

export class CreateAllocationDto {
  @IsNotEmpty({ message: 'Booth ID is required' })
  @IsString({ message: 'Booth ID must be a string' })
  boothId: string;

  @IsNotEmpty({ message: 'Exhibitor ID is required' })
  @IsString({ message: 'Exhibitor ID must be a string' })
  exhibitorId: string;
}

export class BoothAllocationSummaryDto {
  id: string;
  boothCode: string;
  zoneId: string;
  zoneName: string;
}

export class ExhibitorAllocationSummaryDto {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
}

export class UserAllocationSummaryDto {
  id: string;
  username: string;
  displayName: string | null;
}

export class BoothAllocationResponseDto {
  id: string;
  boothId: string;
  exhibitorId: string;
  allocatedById: string;
  status: AllocationStatus;
  allocatedAt: Date;
  releasedAt: Date | null;
  booth?: BoothAllocationSummaryDto;
  exhibitor?: ExhibitorAllocationSummaryDto;
  allocatedBy?: UserAllocationSummaryDto;
}
