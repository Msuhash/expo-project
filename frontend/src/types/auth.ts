export interface User {
  id: string;
  username: string;
  email: string;
  displayName: string | null;
  bio: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SignupPayload {
  username: string;
  email: string;
  password: string;
  displayName?: string;
  bio?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}
