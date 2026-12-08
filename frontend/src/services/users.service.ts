import { api } from './api';
import { authService, type AuthUser } from './auth.service';

interface ApiResponse<T> {
  status: 'success' | 'error';
  message: string;
  data?: T;
}

function authenticatedRequestOptions() {
  const accessToken = authService.getAccessToken();

  if (!accessToken) {
    throw new Error('Your session has expired. Please sign in again.');
  }

  return {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  };
}

export const usersService = {
  async getMyProfile(): Promise<AuthUser> {
    const response = await api.get<ApiResponse<AuthUser>>(
      '/users/me',
      authenticatedRequestOptions(),
    );

    if (!response.data) {
      throw new Error('The profile service returned no user data.');
    }

    return response.data;
  },

  async updateMyProfile(payload: { displayName: string }): Promise<AuthUser> {
    const response = await api.patch<ApiResponse<AuthUser>>(
      '/users/me',
      payload,
      authenticatedRequestOptions(),
    );

    if (!response.data) {
      throw new Error('The profile service returned no updated user data.');
    }

    return response.data;
  },
};
