import axiosClient from './axiosClient';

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

export const login = async (credentials: LoginRequest): Promise<AuthResponse> => {
  const response: any = await axiosClient.post('/auth/login', credentials);
  if (!response.success) throw new Error(response.error || 'Login failed');
  return response.data;
};

export const register = async (userData: RegisterRequest): Promise<AuthResponse> => {
  const response: any = await axiosClient.post('/auth/register', userData);
  if (!response.success) throw new Error(response.error || 'Register failed');
  return response.data;
};

export const logout = async (): Promise<void> => {
  try {
    await axiosClient.post('/auth/logout');
  } catch (error) {
    console.error(error);
  }
  localStorage.removeItem('access_token');
  localStorage.removeItem('user_info');
};

export const getCurrentUser = async () => {
  const response: any = await axiosClient.get('/auth/me');
  if (!response.success) throw new Error(response.error || 'Failed to get user');
  return response.data;
};
