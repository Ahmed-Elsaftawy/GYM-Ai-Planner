import type { ApiEnvelope, AuthTokenResponse, LoginRequest, RegisterRequest } from "../../types/api";
import { apiRequest, session } from "./client";

export async function register(input: RegisterRequest): Promise<void> {
  await apiRequest<ApiEnvelope<unknown>>("/api/user/register", { method: "POST", body: input });
  session.username = input.username;
  const loginResponse = await apiRequest<AuthTokenResponse>("/api/user/login", {
    method: "POST",
    body: { email: input.email, password: input.password },
  });
  session.token = loginResponse.data;
}

export async function login(input: LoginRequest, rememberMe = false): Promise<void> {
  const response = await apiRequest<AuthTokenResponse>("/api/user/login", { method: "POST", body: input });
  window.localStorage.removeItem("ironpulse.token");
  window.sessionStorage.removeItem("ironpulse.token");
  (rememberMe ? window.localStorage : window.sessionStorage).setItem("ironpulse.token", response.data);
}

export function logout(): void {
  session.clear();
}
