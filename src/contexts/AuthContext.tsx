import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import type { User, LoginCredentials, RegisterData } from '@/types';
import authService from '@/services/authService';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
    navigate('/login');
  }, [navigate]);

  // Inactivity timer
  useEffect(() => {
    if (!user) return;

    let timeoutId: NodeJS.Timeout;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        logout();
      }, INACTIVITY_TIMEOUT);
    };

    const events = ['mousedown', 'mousemove', 'keydown', 'scroll', 'touchstart', 'click'];
    
    events.forEach(event => {
      document.addEventListener(event, resetTimer, { passive: true });
    });

    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach(event => {
        document.removeEventListener(event, resetTimer);
      });
    };
  }, [user, logout]);

  // Check for existing session on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        if (authService.isTokenValid()) {
          const storedUser = authService.getStoredUser();
          if (storedUser) {
            setUser(storedUser);
          } else {
            const fetchedUser = await authService.getMe();
            setUser(fetchedUser);
          }
        }
      } catch {
        await authService.logout();
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (credentials: LoginCredentials) => {
    try {
      console.log('AuthContext.login called with:', credentials);
      const { token, user } = await authService.login(credentials);
      console.log('authService.login returned:', { user, tokenLength: token.length });
      
      authService.setAuthData(token, user);
      console.log('Auth data set in localStorage');
      
      setUser(user);
      console.log('User state updated:', user);
      
      // Redirect based on role
      const redirectPath = {
        admin: '/admin',
        doctor: '/doctor',
        staff: '/staff',
        patient: '/patient',
      }[user.role] || '/';
      
      console.log('Navigating to:', redirectPath);
      navigate(redirectPath);
    } catch (error) {
      console.error('Login error in AuthContext:', error);
      // Re-throw error with meaningful message
      if (error instanceof Error && error.message === 'ROLE_MISMATCH') {
        throw new Error('The selected role does not match your account. Please try again with the correct role.');
      }
      throw error;
    }
  };

  const register = async (data: RegisterData) => {
    const { token, user } = await authService.register(data);
    authService.setAuthData(token, user);
    setUser(user);
    
    // Redirect based on role - patients need to complete profile first
    const redirectPath = {
      admin: '/admin',
      doctor: '/doctor',
      patient: '/complete-profile', // Patients complete profile first
      staff: '/staff',
    }[user.role] || '/';
    
    navigate(redirectPath);
  };

  const updateUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
