import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User, Phone, Stethoscope, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import infinityLogo from '@/assets/logo.png';
import { toast } from 'sonner';
import type { UserRole } from '@/types';

const signupSchema = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    phone: z.string().optional(),
    password: z.string().min(6, 'Password must be at least 6 characters'),
    confirmPassword: z.string().min(6, 'Password confirmation is required'),
    role: z.enum(['doctor', 'patient', 'staff'], {
        errorMap: () => ({ message: 'Please select a role' })
    }),
}).refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type SignupFormData = z.infer<typeof signupSchema>;

const roles: { value: UserRole; label: string; description: string; icon: React.ReactNode }[] = [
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

const SignupPage: React.FC = () => {
    const { register: authRegister } = useAuth();
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
        defaultValues: {
            role: 'patient',
        },
    });

    const onSubmit = async (data: SignupFormData) => {
        setIsLoading(true);
        try {
            await authRegister({
                firstName: data.firstName,
                lastName: data.lastName,
                email: data.email,
                phone: data.phone,
                password: data.password,
                role: data.role,
            });
            // authRegister handles navigation, so loading state will remain during redirect
        } catch (error) {
            const errorMsg = error instanceof Error ? error.message : 'Registration failed';
            toast.error(errorMsg);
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
                    <div className="flex flex-col items-center mb-6">
                        <div className="relative mb-4">
                            <div className="animate-logo-glow">
                                <img
                                    src={infinityLogo}
                                    alt="Infinity Medical Technology"
                                    className="w-20 h-20 object-cover rounded-full"
                                />
                            </div>
                        </div>
                        <h1 className="font-display font-bold text-xl text-foreground">Infinity</h1>
                        <p className="text-xs text-primary tracking-[0.3em] uppercase mt-1">Medical Technology</p>
                    </div>

                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-display font-bold text-foreground mb-2">
                            Create Account
                        </h2>
                        <p className="text-muted-foreground">
                            Join us to manage your health journey
                        </p>
                    </div>

                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">First Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        {...register('firstName')}
                                        className={cn('input-medical pl-10', errors.firstName && 'border-destructive focus:ring-destructive')}
                                        placeholder="John"
                                    />
                                </div>
                                {errors.firstName && <p className="mt-1 text-xs text-destructive">{errors.firstName.message}</p>}
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-foreground mb-2">Last Name</label>
                                <div className="relative">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                    <input
                                        type="text"
                                        {...register('lastName')}
                                        className={cn('input-medical pl-10', errors.lastName && 'border-destructive focus:ring-destructive')}
                                        placeholder="Doe"
                                    />
                                </div>
                                {errors.lastName && <p className="mt-1 text-xs text-destructive">{errors.lastName.message}</p>}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">Email Address</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="email"
                                    {...register('email')}
                                    className={cn('input-medical pl-12', errors.email && 'border-destructive focus:ring-destructive')}
                                    placeholder="name@example.com"
                                />
                            </div>
                            {errors.email && <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">Phone Number (Optional)</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type="tel"
                                    {...register('phone')}
                                    className={cn('input-medical pl-12', errors.phone && 'border-destructive focus:ring-destructive')}
                                    placeholder="+1 (555) 000-0000"
                                />
                            </div>
                            {errors.phone && <p className="mt-1 text-sm text-destructive">{errors.phone.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password')}
                                    className={cn('input-medical pl-12 pr-12', errors.password && 'border-destructive focus:ring-destructive')}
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
                            {errors.password && <p className="mt-1 text-sm text-destructive">{errors.password.message}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">Confirm Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type={showConfirmPassword ? 'text' : 'password'}
                                    {...register('confirmPassword')}
                                    className={cn('input-medical pl-12 pr-12', errors.confirmPassword && 'border-destructive focus:ring-destructive')}
                                    placeholder="••••••••"
                                />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                                >
                                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </Button>
                            </div>
                            {errors.confirmPassword && <p className="mt-1 text-sm text-destructive">{errors.confirmPassword.message}</p>}
                        </div>

                        <div>
                            <label htmlFor="signup-role" className="block text-sm font-medium text-foreground mb-3">Select Your Role</label>
                            <select
                                id="signup-role"
                                {...register('role')}
                                className={cn(
                                  'w-full px-4 py-3 rounded-lg border-2 bg-card text-foreground transition-all',
                                  'border-border hover:border-primary/50 focus:border-primary focus:ring-1 focus:ring-primary/50',
                                  errors.role && 'border-destructive focus:ring-destructive'
                                )}
                            >
                                <option value="">Select your role...</option>
                                {roles.map((role) => (
                                    <option key={role.value} value={role.value}>
                                        {role.label}
                                    </option>
                                ))}
                            </select>
                            {errors.role && <p className="mt-2 text-sm text-destructive">{errors.role.message}</p>}
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-3 text-base mt-2"
                        >
                            {isLoading ? (
                                <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign Up
                                    <ArrowRight className="h-5 w-5" />
                                </>
                            )}
                        </Button>
                    </form>

                    <p className="mt-6 text-center text-muted-foreground">
                        Already have an account?{' '}
                        <Link to="/login" className="text-primary font-medium hover:text-primary/80 transition-colors">
                            Sign In
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default SignupPage;
