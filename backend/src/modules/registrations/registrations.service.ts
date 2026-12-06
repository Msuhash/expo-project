import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import {
  CreateRegistrationDto,
  PublicExpoRegistrationInfoDto,
  RegistrationResponseDto,
} from './dto/create-registration.dto.js';
import { Prisma } from '../../generated/prisma/client.js';
import {
  AttendanceStatus,
  ExpoStatus,
  RegistrationStatus,
} from '../../generated/prisma/enums.js';
import { QueryRegistrationsDto } from './dto/query-registrations.dto.js';
import { UpdateAttendanceDto } from './dto/update-attendance.dto.js';


interface PublicExpoRecord {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  coverImageUrl: string | null;
  startAt: Date;
  endAt: Date;
  capacity: number | null;
  venueName: string;
  venueAddress: string;
  status: ExpoStatus;
  registrationEnabled: boolean;
  registrationDeadline: Date | null;
}

interface RegistrationData {
  id: string;
  expoId: string;
  fullName: string;
  email: string;
  phone: string | null;
  organization: string | null;
  registrationStatus: RegistrationStatus;
  attendanceStatus: AttendanceStatus;
  registeredAt: Date;
  checkedInAt: Date | null;
  updatedAt: Date;
}

@Injectable()
export class RegistrationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getPublicExpoInfo(
    slug: string,
  ): Promise<PublicExpoRegistrationInfoDto> {
    const normalizedSlug = slug.trim().toLowerCase();

    const expo = await this.prisma.expo.findUnique({
      where: { slug: normalizedSlug },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        coverImageUrl: true,
        startAt: true,
        endAt: true,
        capacity: true,
        venueName: true,
        venueAddress: true,
        status: true,
        registrationEnabled: true,
        registrationDeadline: true,
      },
    });

    if (!expo || expo.status === ExpoStatus.Draft) {
      throw new NotFoundException('Expo not found');
    }

    const registeredCount = await this.prisma.visitorRegistration.count({
      where: {
        expoId: expo.id,
        registrationStatus: RegistrationStatus.Registered,
      },
    });

    const remainingSpots =
      expo.capacity !== null
        ? Math.max(0, expo.capacity - registeredCount)
        : null;

    const isBeforeDeadline =
      !expo.registrationDeadline || new Date() <= expo.registrationDeadline;
    const hasAvailableCapacity =
      expo.capacity === null || registeredCount < expo.capacity;

    const isRegistrationOpen =
      expo.status === ExpoStatus.Published &&
      expo.registrationEnabled &&
      isBeforeDeadline &&
      hasAvailableCapacity;

    return this.toSafePublicExpoInfo(expo, isRegistrationOpen, remainingSpots);
  }


  async createPublicRegistration(
    slug: string,
    dto: CreateRegistrationDto,
  ): Promise<RegistrationResponseDto> {
    const normalizedSlug = slug.trim().toLowerCase();
    const email = dto.email?.trim().toLowerCase();
    const fullName = dto.fullName?.trim();

    if (!email) {
      throw new BadRequestException('Email is required');
    }
    if (!fullName) {
      throw new BadRequestException('Full name is required');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const expo = await tx.expo.findUnique({
          where: { slug: normalizedSlug },
          select: {
            id: true,
            status: true,
            capacity: true,
            registrationEnabled: true,
            registrationDeadline: true,
          },
        });

        if (!expo || expo.status === ExpoStatus.Draft) {
          throw new NotFoundException('Expo not found');
        }

        if (expo.status !== ExpoStatus.Published) {
          throw new BadRequestException(
            'Registration is only open for published expos',
          );
        }

        if (!expo.registrationEnabled) {
          throw new BadRequestException(
            'Registration is not enabled for this expo',
          );
        }

        if (expo.registrationDeadline && new Date() > expo.registrationDeadline) {
          throw new BadRequestException('Registration deadline has passed');
        }

        if (expo.capacity !== null) {
          await tx.$executeRaw`SELECT id FROM expos WHERE id = ${expo.id} FOR UPDATE`;

          const registeredCount = await tx.visitorRegistration.count({
            where: {
              expoId: expo.id,
              registrationStatus: RegistrationStatus.Registered,
            },
          });

          if (registeredCount >= expo.capacity) {
            throw new BadRequestException(
              'Expo has reached maximum registration capacity',
            );
          }
        }

        const activeReg = await tx.visitorRegistration.findFirst({
          where: {
            expoId: expo.id,
            email,
            registrationStatus: RegistrationStatus.Registered,
          },
        });

        if (activeReg) {
          throw new ConflictException(
            'You are already registered for this expo',
          );
        }

        const registration = await tx.visitorRegistration.create({
          data: {
            expoId: expo.id,
            fullName,
            email,
            phone: dto.phone?.trim() || null,
            organization: dto.organization?.trim() || null,
            registrationStatus: RegistrationStatus.Registered,
            attendanceStatus: AttendanceStatus.NotCheckedIn,
          },
        });

        return this.toSafeRegistration(registration);
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('You are already registered for this expo');
      }
      throw error;
    }
  }


  async getRegistrations(
    expoId: string,
    query?: QueryRegistrationsDto,
  ): Promise<RegistrationResponseDto[]> {
    const searchTerm = query?.search?.trim();

    const where: Prisma.VisitorRegistrationWhereInput = {
      expoId,
      ...(query?.attendanceStatus && {
        attendanceStatus: query.attendanceStatus,
      }),
      ...(query?.registrationStatus && {
        registrationStatus: query.registrationStatus,
      }),
      ...(searchTerm && {
        OR: [
          { fullName: { contains: searchTerm, mode: 'insensitive' } },
          { organization: { contains: searchTerm, mode: 'insensitive' } },
          { email: { contains: searchTerm, mode: 'insensitive' } },
        ],
      }),
    };

    const registrations = await this.prisma.visitorRegistration.findMany({
      where,
      orderBy: {
        registeredAt: 'desc',
      },
    });

    return registrations.map((reg) => this.toSafeRegistration(reg));
  }

  async getRegistrationById(
    expoId: string,
    registrationId: string,
  ): Promise<RegistrationResponseDto> {
    const registration = await this.prisma.visitorRegistration.findFirst({
      where: {
        id: registrationId,
        expoId,
      },
    });
    if (!registration) {
      throw new NotFoundException('Registration not found in this expo');
    }
    return this.toSafeRegistration(registration);
  }

  async cancelRegistration(
    expoId: string,
    registrationId: string,
  ): Promise<RegistrationResponseDto> {
    const expo = await this.prisma.expo.findUnique({
      where: {
        id: expoId,
      },
      select: {
        status: true,
      },
    });

    if (!expo) {
      throw new NotFoundException('Expo not found');
    }

    if (
      expo.status === ExpoStatus.Cancelled ||
      expo.status === ExpoStatus.Completed
    ) {
      throw new BadRequestException(
        'Registrations cannot be cancelled in a cancelled or completed expo',
      );
    }

    const registration = await this.prisma.visitorRegistration.findFirst({
      where: {
        expoId,
        id: registrationId,
      },
    });

    if (!registration) {
      throw new NotFoundException('Registration not found in this expo');
    }

    if (registration.registrationStatus === RegistrationStatus.Cancelled) {
      throw new BadRequestException('Registration is already cancelled');
    }

    const cancelReg = await this.prisma.visitorRegistration.update({
      where: {
        id: registrationId,
      },
      data: {
        registrationStatus: RegistrationStatus.Cancelled,
        attendanceStatus: AttendanceStatus.NotCheckedIn,
        checkedInAt: null,
      },
    });

    return this.toSafeRegistration(cancelReg);
  }

  async updateAttendance(
    expoId: string,
    registrationId: string,
    dto: UpdateAttendanceDto,
  ): Promise<RegistrationResponseDto> {
    const expo = await this.prisma.expo.findUnique({
      where: {
        id: expoId,
      },
      select: {
        status: true,
      },
    });

    if (!expo) {
      throw new NotFoundException('Expo not found');
    }

    if (expo.status !== ExpoStatus.Ongoing) {
      throw new BadRequestException(
        'Visitor attendance can only be updated while the expo is ongoing',
      );
    }

    const registration = await this.prisma.visitorRegistration.findFirst({
      where: {
        id: registrationId,
        expoId,
      },
    });

    if (!registration) {
      throw new NotFoundException('Registration not found in this expo');
    }

    if (registration.registrationStatus === RegistrationStatus.Cancelled) {
      throw new BadRequestException(
        'Cancelled registrations cannot be checked in or updated',
      );
    }

    if (registration.attendanceStatus === dto.attendanceStatus) {
      return this.toSafeRegistration(registration);
    }

    const updatedRegistration = await this.prisma.visitorRegistration.update({
      where: {
        id: registrationId,
      },
      data: {
        attendanceStatus: dto.attendanceStatus,
        checkedInAt:
          dto.attendanceStatus === AttendanceStatus.CheckedIn
            ? new Date()
            : null,
      },
    });

    return this.toSafeRegistration(updatedRegistration);
  }

  private toSafeRegistration(
    registration: RegistrationData,
  ): RegistrationResponseDto {
    return {
      id: registration.id,
      expoId: registration.expoId,
      fullName: registration.fullName,
      email: registration.email,
      phone: registration.phone ?? null,
      organization: registration.organization ?? null,
      registeredAt: registration.registeredAt,
      registrationStatus: registration.registrationStatus,
      checkedInAt: registration.checkedInAt ?? null,
      attendanceStatus: registration.attendanceStatus,
      updatedAt: registration.updatedAt,
    };
  }

  private toSafePublicExpoInfo(
    expo: PublicExpoRecord,
    isRegistrationOpen: boolean,
    remainingSpots: number | null,
  ): PublicExpoRegistrationInfoDto {
    return {
      id: expo.id,
      name: expo.name,
      slug: expo.slug,
      description: expo.description,
      coverImageUrl: expo.coverImageUrl,
      startAt: expo.startAt,
      endAt: expo.endAt,
      capacity: expo.capacity,
      remainingSpots,
      venueName: expo.venueName,
      venueAddress: expo.venueAddress,
      registrationEnabled: expo.registrationEnabled,
      registrationDeadline: expo.registrationDeadline,
      isRegistrationOpen,
    };
  }
}
