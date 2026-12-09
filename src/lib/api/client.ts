import { ApiResponse } from '../../types/auth';

function getApiBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location.hostname.includes('jugadorlibre.com')) {
    return 'https://api.jugadorlibre.com/api';
  }
  return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
}

export const API_BASE_URL = getApiBaseUrl();

// DT-04: Almacenamiento seguro en memoria RAM + Cookie HttpOnly (sin exponer JWT en localStorage a XSS)
let inMemoryToken: string | null = null;

export function getStoredToken(): string | null {
  return inMemoryToken;
}

export function setStoredToken(token: string): void {
  inMemoryToken = token;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('jl_token');
    } catch {
      // Ignorar si localStorage está restringido
    }
  }
}

export function removeStoredToken(): void {
  inMemoryToken = null;
  if (typeof window !== 'undefined') {
    try {
      localStorage.removeItem('jl_token');
    } catch {
      // Ignorar si localStorage está restringido
    }
  }
}

export async function request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    credentials: 'include',
    headers,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: 'Error de comunicación con el servidor',
  }));

  if (!response.ok) {
    throw new Error(data.message || `Error ${response.status}`);
  }

  return data;
}

export async function requestFormData<T>(
  endpoint: string,
  formData: FormData,
  options: { withCredentials?: boolean; fallbackError?: string } = {}
): Promise<ApiResponse<T>> {
  const { withCredentials = true, fallbackError = 'Error al procesar la respuesta del servidor' } = options;
  const token = getStoredToken();
  const headers: Record<string, string> = {};
  if (withCredentials && token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: 'POST',
    ...(withCredentials ? { credentials: 'include' as const } : {}),
    headers,
    body: formData,
  });

  const data = await response.json().catch(() => ({
    success: false,
    message: fallbackError,
  }));

  if (!response.ok) {
    throw new Error(data.message || fallbackError || `Error ${response.status}`);
  }

  return data;
}
