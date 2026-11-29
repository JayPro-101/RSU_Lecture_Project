import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import { authService, type AuthUser } from './auth.service';

interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  sessionExpired: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (
    email: string,
    displayName: string,
    password: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const refreshUser = useCallback(async () => {
    await authService.refresh();
    const currentUser = await authService.getCurrentUser();
    setUser(currentUser);
  }, []);

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setSessionExpired(true);
    };
    window.addEventListener('scope:auth-expired', handleSessionExpired);
    return () => window.removeEventListener('scope:auth-expired', handleSessionExpired);
  }, []);

  useEffect(() => {
    let mounted = true;

    async function initializeAuth() {
      try {
        await refreshUser();
      } catch {
        if (mounted) {
          setUser(null);
        }
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    }

    void initializeAuth();

    return () => {
      mounted = false;
    };
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<AuthUser> => {
    const authenticatedUser = await authService.login({
      email,
      password,
    });

    setUser(authenticatedUser);
    setSessionExpired(false);
    return authenticatedUser;
  };

  const register = async (
    email: string,
    displayName: string,
    password: string
  ) => {
    await authService.register({
      email,
      displayName,
      password,
    });
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      // Clear the local session even if the network request fails.
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        sessionExpired,
        isLoading,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }

  return context;
}
