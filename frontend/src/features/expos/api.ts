import { apiClient } from "@/lib/api-client";
import type {
  CreateExpoPayload,
  DeleteExpoResponse,
  Expo,
  ExpoCategory,
  UpdateExpoPayload,
} from "@/types/expo";

export function createExpo(payload:CreateExpoPayload): Promise<Expo>{
    return apiClient.post<Expo>('/expos', payload);
}

export function updateExpo(id: string, payload:UpdateExpoPayload): Promise<Expo>{
    return apiClient.patch<Expo>(`/expos/${encodeURIComponent(id)}`,payload)
}

export function deleteExpo(id: string): Promise<DeleteExpoResponse>{
    return apiClient.delete<DeleteExpoResponse>(`/expos/${encodeURIComponent(id)}`)
}

// List all published/active expos for public discovery.
export function getExploreExpos():Promise<Expo[]>{
    return apiClient.get<Expo[]>("/expos/explore", {skipAuth:true});
}

// List all expos where the authenticated user is an active team member.
export function getMyExpos():Promise<Expo[]>{
    return apiClient.get<Expo[]>("/expos");
}

/**
   * Get an expo by ID or unique slug.
   * Resolves caller's membership role if authenticated.
   * Forbids unauthenticated/non-member access to Draft expos.
*/
export function getExpoByIdOrSlug(idOrSlug:string):Promise<Expo>{
    return apiClient.get<Expo>(`/expos/${encodeURIComponent(idOrSlug)}`);
}

export function getExpoCategories(): Promise<ExpoCategory[]>{
    return apiClient.get<ExpoCategory[]>(`/expos/categories`, { skipAuth: true });
}