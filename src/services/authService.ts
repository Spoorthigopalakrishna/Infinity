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
    
    try {
      const response = await api.post<AuthResponse>('/auth/login', credentials);
      console.log('authService.login API response:', response.data);
      return response.data;
    } catch (error) {
      console.log('authService.login API failed, using mock response:', error);
      
      // Check if this is an admin email - admins can login without signup
      const isAdmin = this.isAdminEmail(credentials.email);
      
      if (isAdmin) {
        console.log('Admin login detected for:', credentials.email);
        const userId = `user_${credentials.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
        const user: User = {
          id: userId,
          email: credentials.email,
          firstName: 'Admin',
          lastName: '',
          role: 'admin',
          createdAt: new Date().toISOString(),
        };
        const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 30 * 60 * 1000 }));
        console.log('Admin login successful:', { user, tokenLength: token.length });
        return { token, user };
      }
      
      // Get registered users - non-admin users can only login if they've signed up
      const registeredUsers = localStorage.getItem('registered_users') ? JSON.parse(localStorage.getItem('registered_users')!) : {};
      
      // Check if user exists in registered users
      if (!registeredUsers[credentials.email]) {
        console.log('User not found in registered users:', credentials.email);
        throw new Error('No account found for this email. Please sign up first.');
      }
      
      // Get user data from registered users
      const userData = registeredUsers[credentials.email];
      
      // Verify role matches if provided
      if (credentials.role && credentials.role !== userData.role) {
        console.log('Role mismatch for user:', credentials.email, 'Expected:', userData.role, 'Got:', credentials.role);
        throw new Error('ROLE_MISMATCH');
      }
      
      const user: User = {
        ...userData,
        createdAt: userData.createdAt || new Date().toISOString(),
      };
      
      const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 30 * 60 * 1000 }));
      console.log('Login successful:', { user, tokenLength: token.length });
      return { token, user };
    }
  },

  async register(data: RegisterData): Promise<AuthResponse> {
    try {
      console.log('authService.register called with:', data);
      const response = await api.post<AuthResponse>('/auth/register', data);
      console.log('authService.register API response:', response.data);
      return response.data;
    } catch (error) {
      console.log('authService.register API failed, using mock response:', error);
      
      // Create user ID
      const userId = `user_${data.email.replace(/[^a-zA-Z0-9]/g, '_')}`;
      
      // Store user in registered_users
      const registeredUsers = localStorage.getItem('registered_users') ? JSON.parse(localStorage.getItem('registered_users')!) : {};
      
      // Check if user already registered
      if (registeredUsers[data.email]) {
        console.log('User already registered:', data.email);
        throw new Error('An account with this email already exists. Please sign in instead.');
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
      
      // Store the registered user
      registeredUsers[data.email] = user;
      localStorage.setItem('registered_users', JSON.stringify(registeredUsers));
      
      const token = btoa(JSON.stringify({ userId: user.id, role: user.role, exp: Date.now() + 30 * 60 * 1000 }));
      console.log('Registration successful:', { userId, email: data.email, role: data.role });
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
