import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { Mail, Lock, Eye, EyeOff, ArrowRight, User } from 'lucide-react';
import infinityLogo from '@/assets/logo.png';
import { toast } from 'sonner';

const signupSchema = z.object({
    firstName: z.string().min(2, 'First name must be at least 2 characters'),
    lastName: z.string().min(2, 'Last name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    password: z.string().min(6, 'Password must be at least 6 characters'),
});

type SignupFormData = z.infer<typeof signupSchema>;

const SignupPage: React.FC = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<SignupFormData>({
        resolver: zodResolver(signupSchema),
    });

    const onSubmit = async (data: SignupFormData) => {
        setIsLoading(true);
        // Simulate API call
        setTimeout(() => {
            setIsLoading(false);
            toast.success('Account created successfully! Please login.');
            navigate('/login');
        }, 1500);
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
                            <label className="block text-sm font-medium text-foreground mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password')}
                                    className={cn('input-medical pl-12 pr-12', errors.password && 'border-destructive focus:ring-destructive')}
                                    placeholder="••••••••"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </button>
                            </div>
                            {errors.password && <p className="mt-1 text-sm text-destructive">{errors.password.message}</p>}
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="btn-primary w-full py-3 text-base mt-2"
                        >
                            {isLoading ? (
                                <div className="h-5 w-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            ) : (
                                <>
                                    Sign Up
                                    <ArrowRight className="h-5 w-5" />
                                </>
                            )}
                        </button>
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
