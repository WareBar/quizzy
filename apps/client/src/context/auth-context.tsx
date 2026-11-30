import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import type {
  ChangePasswordInput,
  CreateUserInput,
  UserResponse,
} from '@quizzy/shared';

import { getApiError, type ApiErrorResponse } from '../lib/api-error';
import api, {
  AUTH_EXPIRED_EVENT,
  ensureCsrfCookie,
  refreshSession,
  resetCsrfToken,
} from '../utils/api';

interface AuthProviderProps {
  children: ReactNode;
}

interface AuthResult {
  success: boolean;
  user?: UserResponse;
  error?: ApiErrorResponse;
}

interface MessageResult {
  success: boolean;
  message?: string;
  error?: ApiErrorResponse;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: UserResponse | null;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<AuthResult>;
  loginWithGoogle: (token: string) => Promise<AuthResult>;
  logout: () => Promise<void>;
  register: (userData: CreateUserInput) => Promise<MessageResult & { user?: UserResponse }>;
  changePassword: (passwords: ChangePasswordInput) => Promise<MessageResult>;
  fetchUserProfile: () => Promise<void>;
  refreshAccessToken: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<UserResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const clearAuthState = useCallback(() => {
    resetCsrfToken();
    setIsAuthenticated(false);
    setUser(null);
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const response = await api.get<UserResponse>('/users/me');
      setUser(response.data);
      setIsAuthenticated(true);
    } catch {
      clearAuthState();
    } finally {
      setIsLoading(false);
    }
  }, [clearAuthState]);

  const refreshAccessToken = useCallback(async (): Promise<boolean> => {
    const refreshed = await refreshSession();
    if (refreshed) {
      await fetchUserProfile();
    } else {
      clearAuthState();
    }
    return refreshed;
  }, [clearAuthState, fetchUserProfile]);

  useEffect(() => {
    const checkAuth = async () => {
      await ensureCsrfCookie();
      await fetchUserProfile();
    };

    checkAuth().catch(() => {
      clearAuthState();
      setIsLoading(false);
    });

    const handleExpired = () => clearAuthState();
    window.addEventListener(AUTH_EXPIRED_EVENT, handleExpired);
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, handleExpired);
  }, [clearAuthState, fetchUserProfile]);

  const login = async (username: string, password: string): Promise<AuthResult> => {
    try {
      await ensureCsrfCookie();
      const response = await api.post<UserResponse>('/auth/login', { username, password });
      setUser(response.data);
      setIsAuthenticated(true);
      setIsLoading(false);
      return { success: true, user: response.data };
    } catch (error) {
      const apiError = getApiError(error);
      console.error('Login failed:', apiError);
      return { success: false, error: apiError };
    }
  };

  const loginWithGoogle = async (googleToken: string): Promise<AuthResult> => {
    try {
      await ensureCsrfCookie();
      const response = await api.post<{ user: UserResponse }>('/auth/google', {
        token: googleToken,
      });
      setUser(response.data.user);
      setIsAuthenticated(true);
      setIsLoading(false);
      return { success: true, user: response.data.user };
    } catch (error) {
      const apiError = getApiError(error, 'Google login failed.');
      console.error('Google login failed:', apiError);
      return { success: false, error: apiError };
    }
  };

  const logout = useCallback(async (): Promise<void> => {
    try {
      await api.post('/auth/logout');
    } catch {
      clearAuthState();
    } finally {
      clearAuthState();
    }
  }, [clearAuthState]);

  const register = async (
    userData: CreateUserInput
  ): Promise<MessageResult & { user?: UserResponse }> => {
    try {
      await ensureCsrfCookie();
      const response = await api.post<UserResponse>('/auth/register', userData);
      setUser(response.data);
      setIsAuthenticated(true);
      setIsLoading(false);
      return {
        success: true,
        message: 'Registration successful',
        user: response.data,
      };
    } catch (error) {
      const apiError = getApiError(error);
      console.error('Registration failed:', apiError);
      return { success: false, error: apiError };
    }
  };

  const changePassword = async (passwords: ChangePasswordInput): Promise<MessageResult> => {
    try {
      const response = await api.post<{ message: string }>(
        '/users/me/changePassword',
        passwords
      );
      return {
        success: true,
        message: response.data.message || 'Change password successful',
      };
    } catch (error) {
      const apiError = getApiError(error);
      console.error('Changing password failed:', apiError);
      return { success: false, error: apiError };
    }
  };

  const value: AuthContextType = {
    isAuthenticated,
    user,
    isLoading,
    login,
    logout,
    register,
    changePassword,
    fetchUserProfile,
    refreshAccessToken,
    loginWithGoogle,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
