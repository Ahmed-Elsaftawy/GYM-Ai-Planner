import type { ApiEnvelope, ProfileRequest } from "../../types/api";
import { apiRequest, session } from "./client";

export type Profile = ProfileRequest;

export async function getProfile(): Promise<Profile | null> {
  try {
    const response = await apiRequest<ApiEnvelope<Profile | null>>("/api/profile", { authenticated: true });
    const profile = response.data ?? null;
    session.cachedProfile = profile;
    return profile;
  } catch (error) {
    if (error instanceof Error && "status" in error && error.status === 404) return null;
    throw error;
  }
}

export async function createProfile(input: ProfileRequest): Promise<Profile> {
  const response = await apiRequest<ApiEnvelope<Profile>>("/api/profile", {
    method: "POST",
    body: input,
    authenticated: true,
  });
  session.cachedProfile = response.data;
  return response.data;
}
