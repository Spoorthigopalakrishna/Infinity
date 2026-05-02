import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import authService from '@/services/authService';
import { cn } from '@/lib/utils';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Stethoscope, Users, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import infinityLogo from '@/assets/logo.png';
import type { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
  role: z.string().optional(),
});

type LoginFormData = z.infer<typeof loginSchema>;

const roles: { value: Exclude<UserRole, 'admin'>; label: string; description: string; icon: React.ReactNode }[] = [
  { 
    value: 'doctor', 
    label: 'Doctor', 
    description: 'Healthcare Provider',
    icon: <Stethoscope className="h-5 w-5" />
  },
  { 
    value: 'patient', 
    label: 'Patient', 
    description: 'Patient Account',
    icon: <User className="h-5 w-5" />
  },
  { 
    value: 'staff', 
    label: 'Staff', 
    description: 'Medical Staff',
    icon: <Users className="h-5 w-5" />
  },
];

const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [roleError, setRoleError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onSubmit',
  });

  // Watch the email field to show/hide role selector
  const emailValue = watch('email');

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);
    setRoleError(null);
    try {
      const email = data.email || '';
      const password = data.password || '';
      
      // Check if this is an admin account - admins don't need to select a role
      const isAdmin = authService.isAdminEmail(email);
      
      // If admin, role is automatically set to 'admin'
      // If not admin, role must be selected
      if (!isAdmin && !data.role) {
        setRoleError('Please select your role');
        setIsLoading(false);
        return;
      }
      
      const role: UserRole = isAdmin ? 'admin' : (data.role as UserRole);
      
      await login({ email, password, role });
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Login failed';
      setError(errorMsg || 'Invalid email or password');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden login-page-bg">
      {/* Background glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-20 bg-glow-1" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 rounded-full opacity-10 bg-glow-2" />

      <div className="w-full max-w-md animate-fade-in relative z-10">
        {/* Card */}
        <div className="bg-card/90 backdrop-blur-sm border border-border rounded-2xl p-8 shadow-xl">
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="relative mb-4">
              {/* Animated Logo */}
              <div className="animate-logo-glow">
                <img
                  src={infinityLogo}
                  alt="Infinity Medical Technology"
                  className="w-28 h-28 object-cover rounded-full"
                />
              </div>
            </div>
            <h1 className="font-display font-bold text-2xl text-foreground">Infinity</h1>
            <p className="text-sm text-primary tracking-[0.3em] uppercase mt-1">Medical Technology</p>
          </div>

          <div className="text-center mb-8">
            <h2 className="text-2xl font-display font-bold text-foreground mb-2">
              Welcome Back
            </h2>
            <p className="text-muted-foreground">
              Sign in to access your secure dashboard
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm text-center flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {error}
            </div>
          )}

          {roleError && (
            <div className="mb-6 p-4 rounded-lg bg-warning/10 border border-warning/30 text-warning text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              {roleError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type="email"
                  {...register('email')}
                  className={cn(
                    'input-medical pl-12',
                    errors.email && 'border-destructive focus:ring-destructive'
                  )}
                  placeholder="doctor@hospital.com"
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  {...register('password')}
                  className={cn(
                    'input-medical pl-12 pr-12',
                    errors.password && 'border-destructive focus:ring-destructive'
                  )}
                  placeholder="••••••••"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </Button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            {!authService.isAdminEmail(emailValue || '') && (
              <div>
                <label htmlFor="login-role" className="block text-sm font-medium text-foreground mb-3">
                  Account Type
                </label>
                <select
                  id="login-role"
                  {...register('role')}
                  className={cn(
                    'w-full px-4 py-3 rounded-lg border-2 bg-card text-foreground transition-all',
                    'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                    errors.role && 'border-destructive focus:ring-destructive'
                  )}
                >
                  <option value="">Select your role...</option>
                  {roles.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                {errors.role && (
                  <p className="mt-2 text-sm text-destructive">{errors.role.message}</p>
                )}
              </div>
            )}

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-border bg-card text-primary focus:ring-primary focus:ring-offset-0 focus:ring-offset-background"
                />
                <span className="text-sm text-muted-foreground">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-primary hover:text-primary/80 transition-colors">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" disabled={isLoading} variant="primary" className="w-full py-4 text-base">
              {isLoading ? (
                <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-8 text-center text-muted-foreground">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary font-medium hover:text-primary/80 transition-colors">
              Sign Up
            </Link>
          </p>
        </div>
      </div>

      {/* Copyright Footer */}
      <div className="absolute bottom-4 left-0 right-0 text-center z-10">
        <p className="text-xs text-muted-foreground/50">
          © 2026 Infinity Medical Technology. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;