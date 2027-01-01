export type UserRole = 'player' | 'scout' | 'admin' | 'staff' | 'advertiser' | 'curator';

export interface User {
  id: string;
  email: string;
  role: UserRole;
  first_name?: string | null;
  last_name?: string | null;
  organization_name?: string | null;
  avatar_url?: string | null;
  is_active: boolean;
  created_at?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  redirectTo: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  total?: number;
  errors?: any[];
}
