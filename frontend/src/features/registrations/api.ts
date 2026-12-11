import { apiClient } from "@/lib/api-client";
import type {
  CreateRegistrationPayload,
  PublicExpoRegistrationInfo,
  QueryRegistrationsParams,
  Registration,
  UpdateAttendancePayload,
} from "@/types/registration";

export function getPublicExpoInfo(
  slug: string,
): Promise<PublicExpoRegistrationInfo> {
  return apiClient.get<PublicExpoRegistrationInfo>(
    `/public/expos/${encodeURIComponent(slug)}/registrations`,
    { skipAuth: true },
  );
}

export function createPublicRegistration(
  slug: string,
  payload: CreateRegistrationPayload,
): Promise<Registration> {
  return apiClient.post<Registration>(
    `/public/expos/${encodeURIComponent(slug)}/registrations`,
    payload,
    { skipAuth: true },
  );
}

export function getExpoRegistrations(
  expoId: string,
  params?: QueryRegistrationsParams,
): Promise<Registration[]> {
  const searchParams = new URLSearchParams();
  if (params?.registrationStatus) {
    searchParams.set("registrationStatus", params.registrationStatus);
  }
  if (params?.attendanceStatus) {
    searchParams.set("attendanceStatus", params.attendanceStatus);
  }
  if (params?.search) {
    searchParams.set("search", params.search);
  }

  const query = searchParams.toString();
  const path = `/expos/${encodeURIComponent(expoId)}/registrations${
    query ? `?${query}` : ""
  }`;

  return apiClient.get<Registration[]>(path);
}

export function cancelRegistration(
  expoId: string,
  registrationId: string,
): Promise<Registration> {
  return apiClient.patch<Registration>(
    `/expos/${encodeURIComponent(expoId)}/registrations/${encodeURIComponent(registrationId)}/cancel`,
  );
}

export function updateRegistrationAttendance(
  expoId: string,
  registrationId: string,
  payload: UpdateAttendancePayload,
): Promise<Registration> {
  return apiClient.patch<Registration>(
    `/expos/${encodeURIComponent(expoId)}/registrations/${encodeURIComponent(registrationId)}/attendance`,
    payload,
  );
}
