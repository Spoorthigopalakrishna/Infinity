import api from '@/lib/api';
import type { AuthResponse, LoginCredentials, RegisterData, User } from '@/types';

// Simulated API calls - replace with real endpoints
export const authService = {
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Try the real API first
    try {
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      return response.data;
    } catch {
      // Frontend-only mode: use consistent ID based on email
      const storedUser = this.getStoredUser();
      let userId = storedUser?.id;
      
      // If no stored user, check if we have a persistent ID in localStorage for this email
      if (!userId) {
        const persistentIds = localStorage.getItem('user_ids') ? JSON.parse(localStorage.getItem('user_ids')!) : {};
        userId = persistentIds[credentials.email];
        
        // If still no ID, create one and store it
        if (!userId) {
          userId = `user_${credentials.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
          persistentIds[credentials.email] = userId;
          localStorage.setItem('user_ids', JSON.stringify(persistentIds));
        }
      }

      const user: User = {
        id: userId,
        email: credentials.email,
        firstName: credentials.email.split('@')[0],
        lastName: '',
        role: credentials.email.includes('admin') ? 'admin' : 
              credentials.email.includes('doctor') ? 'doctor' : 'patient',
        createdAt: new Date().toISOString(),
      };
      const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 30 * 60 * 1000 }));
      return { token, user };
    }
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/register', data);
      return response.data;
    } catch {
      // Mock response for demo - use consistent ID based on email
      const persistentIds = localStorage.getItem('user_ids') ? JSON.parse(localStorage.getItem('user_ids')!) : {};
      let userId = persistentIds[data.email];
      
      // If no ID exists, create one and store it
      if (!userId) {
        userId = `user_${data.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
        persistentIds[data.email] = userId;
        localStorage.setItem('user_ids', JSON.stringify(persistentIds));
      }

      const user: User = {
        id: userId,
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        phone: data.phone,
        createdAt: new Date().toISOString(),
      };
      const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 30 * 60 * 1000 }));
      return { token, user };
    }
  },

  async getMe(): Promise<User> {
    try {
      const response = await api.get<User>('/me');
      return response.data;
    } catch {
      // Return stored user for demo
      const userStr = localStorage.getItem('user');
      if (userStr) {
        return JSON.parse(userStr);
      }
      throw new Error('Not authenticated');
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout');
    } catch {
      // Continue with local logout even if API fails
    }
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
  },

  getStoredToken(): string | null {
    return localStorage.getItem('accessToken');
  },

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setAuthData(token: string, user: User): void {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  isTokenValid(): boolean {
    const token = this.getStoredToken();
    if (!token) return false;
    
    try {
      const payload = JSON.parse(atob(token));
      return payload.exp > Date.now();
    } catch {
      return false;
    }
  },
};

export default authService;
