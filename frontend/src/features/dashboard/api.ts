import { apiClient } from "@/lib/api-client";
import type { DashboardResponse } from "@/types/dashboard";

export function getExpoDashboard(expoId: string): Promise<DashboardResponse> {
  return apiClient.get<DashboardResponse>(
    `/expos/${encodeURIComponent(expoId)}/dashboard`,
  );
}
