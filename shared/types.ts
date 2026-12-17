export interface AuthUser {
  id: string;
  email: string;
  createdAt: string;
}

export interface AuthRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export interface ApiErrorResponse {
  message: string;
  fieldErrors?: Record<string, string>;
}
