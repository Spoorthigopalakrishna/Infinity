import api from '@/lib/api';
import type { AuthResponse, LoginCredentials, RegisterData, User, UserRole } from '@/types';

// Predefined admin emails - add admin emails here
const ADMIN_EMAILS = ['admin@hospital.com', 'admin@infinitymedical.com', 'admin@infinity.med'];

// Simulated API calls - replace with real endpoints
export const authService = {
  isAdminEmail(email: string): boolean {
    // Check predefined admin emails
    if (ADMIN_EMAILS.includes(email.toLowerCase())) {
      return true;
    }
    // Also check locally stored admin emails
    const adminEmails = localStorage.getItem('admin_emails') ? JSON.parse(localStorage.getItem('admin_emails')!) : [];
    return adminEmails.includes(email.toLowerCase());
  },

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    console.log('authService.login called with:', credentials);
    
    // Always use frontend mode for now - log any API attempt but don't wait
    const storedUser = this.getStoredUser();
    let userId = storedUser?.id;
    let storedRole: UserRole | null = null;
    
    // Check if we have a stored user with this email
    if (storedUser && storedUser.email === credentials.email) {
      storedRole = storedUser.role;
    } else {
      // Check if we have a persistent record for this email
      const persistentIds = localStorage.getItem('user_ids') ? JSON.parse(localStorage.getItem('user_ids')!) : {};
      const persistentRoles = localStorage.getItem('user_roles') ? JSON.parse(localStorage.getItem('user_roles')!) : {};
      
      if (persistentIds[credentials.email]) {
        userId = persistentIds[credentials.email];
        storedRole = persistentRoles[credentials.email];
      }
    }

    // Determine role based on provided credentials or predefined admin emails
    let role: UserRole;
    
    // If role is provided in credentials, use it (this is the case for admin login)
    if (credentials.role) {
      role = credentials.role;
      console.log('Using role from credentials:', role);
    } else if (ADMIN_EMAILS.includes(credentials.email.toLowerCase())) {
      role = 'admin';
      console.log('Detected admin email, setting role to admin');
    } else if (storedRole) {
      role = storedRole;
      console.log('Using stored role:', role);
    } else {
      // Default to patient role if not found
      role = 'patient';
      console.log('Using default role: patient');
    }

    // Generate user ID if new user
    if (!userId) {
      userId = `user_${credentials.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const persistentIds = localStorage.getItem('user_ids') ? JSON.parse(localStorage.getItem('user_ids')!) : {};
      const persistentRoles = localStorage.getItem('user_roles') ? JSON.parse(localStorage.getItem('user_roles')!) : {};
      persistentIds[credentials.email] = userId;
      persistentRoles[credentials.email] = role;
      localStorage.setItem('user_ids', JSON.stringify(persistentIds));
      localStorage.setItem('user_roles', JSON.stringify(persistentRoles));
      console.log('Created new user:', userId);
    }

    const user: User = {
      id: userId,
      email: credentials.email,
      firstName: credentials.email.split('@')[0],
      lastName: '',
      role: role,
      createdAt: new Date().toISOString(),
    };
    const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 30 * 60 * 1000 }));
    console.log('Login successful:', { user, tokenLength: token.length });
    return { token, user };
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      const response = await api.post<AuthResponse>('/auth/register', data);
      return response.data;
    } catch {
      // Mock response for demo - use consistent ID based on email and store role
      const persistentIds = localStorage.getItem('user_ids') ? JSON.parse(localStorage.getItem('user_ids')!) : {};
      const persistentRoles = localStorage.getItem('user_roles') ? JSON.parse(localStorage.getItem('user_roles')!) : {};
      let userId = persistentIds[data.email];
      
      // If no ID exists, create one and store it with role
      if (!userId) {
        userId = `user_${data.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
        persistentIds[data.email] = userId;
        persistentRoles[data.email] = data.role;
        localStorage.setItem('user_ids', JSON.stringify(persistentIds));
        localStorage.setItem('user_roles', JSON.stringify(persistentRoles));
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
