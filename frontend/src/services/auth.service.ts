import { api } from './api';

export interface User {
  id: number;
  email: string;
  nombre: string;
  activo: boolean;
  es_propietario: boolean;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

export const authService = {
  /** Authenticate user and return JWT token */
  login: (email: string, password: string) => 
    api.post<LoginResponse>('/api/auth/login', { email, password }, false),

  /** Get information about the currently authenticated user */
  getMe: () => api.get<User>('/api/auth/me'),
};
