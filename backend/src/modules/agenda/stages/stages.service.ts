import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service.js';
import { CreateStageDto, StageResponseDto, StageSessionSummaryDto } from './dto/create-stage.dto.js';
import { ExpoStatus} from '../../../generated/prisma/enums.js';
import { UpdateStageDto } from './dto/update-stage.dto.js';


interface StageWithRelation {
  id: string
  expoId: string
  name: string
  description: string | null
  capacity: number | null
  createdAt: Date
  updatedAt: Date
   _count?: {
    sessions: number;
  };
  sessions?: StageSessionSummaryDto[];
}

const STAGE_INCLUDE = {
  _count: {
    select: { sessions: true },
  },
  sessions: {
    select: {
      id: true,
      title: true,
      type: true,
      status: true,
      startAt: true,
      endAt: true,
    },
    orderBy: {
      startAt: 'asc',
    },
  },
} as const;


@Injectable()
export class StagesService {
  constructor(private readonly prisma: PrismaService) {}

  async createStage(expoId: string, dto:CreateStageDto): Promise<StageResponseDto>{
    
    const expo = await this.prisma.expo.findUnique({
      where: {id: expoId},
      select: {
        status:true
      }
    });

    if(!expo) {
      throw new NotFoundException("the expo not found")
    }

    if(expo.status === ExpoStatus.Cancelled || expo.status === ExpoStatus.Completed) {
      throw new BadRequestException(" the stage can't be created in completed or the cancelled expo")
    }

    const name = dto.name.trim()

    const existingStageName = await this.prisma.stage.findFirst({
      where: {
        expoId,
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });

    if(existingStageName) {
      throw new ConflictException(`the ${dto.name} is already exists in this expo`)
    }

    const stage = await this.prisma.stage.create({
      data: {
        expoId,
        name,
        description: dto.description?.trim() || null,
        capacity: dto.capacity ?? null,
      },
      include: {
        _count: {
          select: { sessions: true },
        },
      },
    });

    return this.toSafeStage(stage);
    
  }


  async getStages(expoId: string): Promise<StageResponseDto[]> {
    
    const stages = await this.prisma.stage.findMany({
      where: {
        expoId,
      },
      include: STAGE_INCLUDE,
      orderBy: {
        createdAt: "asc",
      },
    });

    return stages.map((stage) => this.toSafeStage(stage));
  }


  async getStageById(expoId:string, stageId:string): Promise<StageResponseDto> {

    const stage = await this.prisma.stage.findFirst({
      where: {
        id: stageId,
        expoId,
      },
      include: STAGE_INCLUDE,
    });

    if(!stage) {
      throw new NotFoundException("the stage not found")
    }

    return this.toSafeStage(stage);
    
  }

  async updateStage(expoId: string, stageId:string, dto:UpdateStageDto): Promise<StageResponseDto>{

    const expo = await this.prisma.expo.findUnique({
      where: {
        id: expoId,
      },
      select: {
        status: true,
      }
    });

    if (!expo) {
      throw new NotFoundException("the expo not found")
    }

    if (expo.status === ExpoStatus.Cancelled || expo.status === ExpoStatus.Completed) {
      throw new BadRequestException("the expo is completed or cancelled , stage cannot be updated")
    }

    const existingStage = await this.prisma.stage.findFirst({
      where: {
        id: stageId,
        expoId,
      },
    });
    
    if(!existingStage) {
      throw new NotFoundException("the stage not found")
    }

    const name = dto.name?.trim();

    if(name && name.toLowerCase() !== existingStage.name.toLowerCase()) {

      const existingStageName = await this.prisma.stage.findFirst({
        where: {
          expoId,
          id:{
            not: stageId
          },
          name: {
            equals: name,
            mode: "insensitive",
          },
        },
      });

      if(existingStageName) {
        throw new ConflictException(`the ${dto.name} is already exists in this expo`)
      }
    }

    const updatedStage = await this.prisma.stage.update({
      where: {
        id: stageId,
        expoId,
      },
      data: {
        ...(name !== undefined && { name }),
        ...(dto.description !== undefined && {description: dto.description?.trim() || null}),
        ...(dto.capacity !== undefined && { capacity: dto.capacity ?? null }),
      },
      include: STAGE_INCLUDE,
    });

    return this.toSafeStage(updatedStage)
  
  }

  async deleteStage(expoId: string, stageId: string): Promise<{message: string}>{

    const expo = await this.prisma.expo.findUnique({
      where: {
        id: expoId,
      },
      select: {
        status: true,
      }
    });

    if (!expo) {
      throw new NotFoundException("the expo not found")
    }

    if (expo.status === ExpoStatus.Cancelled || expo.status === ExpoStatus.Completed) {
      throw new BadRequestException("the expo is completed or cancelled , stage cannot be deleted")
    }

    const stage = await this.prisma.stage.findFirst({
      where: {
        id: stageId,
        expoId,
      },
      include: {
        _count: {
          select: { sessions: true },
        },
      },
    });

    if (!stage) {
      throw new NotFoundException("the stage not found")
    }

    if (stage._count.sessions > 0) {
      throw new BadRequestException("the stage has sessions , stage cannot be deleted")
    }

    await this.prisma.stage.delete({
      where: {
        id: stageId,
        expoId,
      },
    });

    return {message: 'stage deleted successfully'};
  }


  private toSafeStage(stage: StageWithRelation ): StageResponseDto {
    return {
      id: stage.id,
      name: stage.name,
      description: stage.description ?? null,
      capacity: stage.capacity ?? null,
      expoId: stage.expoId,
      createdAt: stage.createdAt,
      updatedAt: stage.updatedAt,
      sessionCount: stage._count?.sessions ?? stage.sessions?.length ?? 0,
      sessions: stage.sessions?.map((session) => ({
        id: session.id,
        title: session.title,
        type: session.type,
        status: session.status,
        startAt: session.startAt,
        endAt: session.endAt,
      })),
    }
  }
}
