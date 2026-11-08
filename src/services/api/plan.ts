import type { ApiEnvelope, PlanRow } from "../../types/api";
import { apiRequest } from "./client";

export async function getPlan(): Promise<PlanRow> {
  const response = await apiRequest<ApiEnvelope<PlanRow>>("/api/plan", { authenticated: true });
  return response.data;
}

export async function generatePlan(): Promise<PlanRow> {
  const response = await apiRequest<ApiEnvelope<PlanRow>>("/api/plan/generate", {
    method: "POST",
    body: {},
    authenticated: true,
  });
  return response.data;
}
