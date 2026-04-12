import { mockUser, mockDelay } from '../utils/mockData';

// ==================== TYPES ====================
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    name: string;
    avatar?: string;
  };
  accessToken: string;
  refreshToken?: string;
}

// ==================== MOCK AUTH APIs ====================

export const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
  await mockDelay(600);
  // Accept any credentials for demo
  return {
    user: {
      id: mockUser.id,
      email: credentials.email || mockUser.email,
      name: credentials.email?.split('@')[0] || mockUser.name,
    },
    accessToken: 'mock-jwt-token-' + Date.now(),
    refreshToken: 'mock-refresh-token-' + Date.now(),
  };
};

export const register = async (userData: RegisterRequest): Promise<AuthResponse> => {
  await mockDelay(600);
  return {
    user: {
      id: 'user-' + Date.now(),
      email: userData.email,
      name: userData.name,
    },
    accessToken: 'mock-jwt-token-' + Date.now(),
    refreshToken: 'mock-refresh-token-' + Date.now(),
  };
};

export const logout = async (): Promise<void> => {
  localStorage.removeItem('access_token');
  localStorage.removeItem('user_info');
};

export const getCurrentUser = async () => {
  await mockDelay(200);
  return mockUser;
};
