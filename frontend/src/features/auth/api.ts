import { apiClient } from "../../lib/api-client";
import type {
  AuthResponse,
  LoginPayload,
  SignupPayload,
  User,
} from "@/types/auth";

export function signupApi(payload: SignupPayload): Promise<AuthResponse>{
    return apiClient.post<AuthResponse>("/auth/signup",payload, { skipAuth: true})
}

export function loginApi(payload: LoginPayload): Promise<AuthResponse>{
    return apiClient.post<AuthResponse>("/auth/login", payload, {skipAuth: true})
}

export function getMeApi(): Promise<User>{
    return apiClient.get<User>("/auth/me");
}