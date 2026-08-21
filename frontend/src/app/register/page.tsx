'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  ArrowLeftIcon,
  UserIcon,
  MailIcon,
  LockIcon,
  EyeIcon,
  EyeOffIcon,
  CheckIcon,
} from '../../components/icons';
import { GoogleButton } from '../../components/auth';
import { useRegisterMutation } from '../../hooks';

const registerSchema = z
  .object({
    name: z.string().min(1, 'Please fill in all required fields.'),
    email: z
      .string()
      .min(1, 'Please fill in all required fields.')
      .email('Please enter a valid email address.'),
    password: z
      .string()
      .min(1, 'Please fill in all required fields.')
      .min(6, 'Password must be at least 6 characters long.'),
    confirmPassword: z.string().min(1, 'Please fill in all required fields.'),
    acceptTerms: z.boolean().refine((val) => val === true, {
      message: 'You must accept the Terms of Service to create an account.',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export default function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');
  const registerMutation = useRegisterMutation();

  const {
    register,
    handleSubmit,
    watch,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const watchPassword = watch('password');
  const watchConfirmPassword = watch('confirmPassword');

  // Helper for password strength
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { label: '', color: 'bg-transparent', width: 'w-0' };
    if (pass.length < 6) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/3' };
    if (pass.length < 10 || !/[0-9]/.test(pass))
      return { label: 'Medium', color: 'bg-amber-500', width: 'w-2/3' };
    return { label: 'Strong', color: 'bg-emerald-400', width: 'w-full' };
  };

  const strength = getPasswordStrength(watchPassword || '');

  const onSubmit = async (data: RegisterFormData) => {
    setServerError('');
    setIsLoading(true);

    try {
      await registerMutation.mutateAsync({ name: data.name, email: data.email, password: data.password });
      setSuccess(true);

    } catch (error: any) {
      setServerError(error?.response?.data?.message || error?.message || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFormSubmit = handleSubmit(onSubmit);

  const formError =
    errors.name?.message ||
    errors.email?.message ||
    errors.password?.message ||
    errors.confirmPassword?.message ||
    errors.acceptTerms?.message ||
    serverError;

  return (
    <div className="relative min-h-screen w-full bg-[#111613] text-slate-200 flex flex-col items-center justify-center p-4 font-sans select-none overflow-hidden py-12">
      {/* Background Decorative Canvas Grid */}
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(rgba(16, 185, 129, 0.25) 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      />

      {/* Top Left Navigation Link */}
      <div className="absolute top-6 left-6 z-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#151d18] border border-[#233128] hover:border-[#10b981]/50 text-xs font-medium text-slate-300 hover:text-white transition-all shadow-md group"
        >
          <span className="group-hover:-translate-x-0.5 transition-transform">
            <ArrowLeftIcon />
          </span>
          <span>Back to Canvas</span>
        </Link>
      </div>

      {/* Main Auth Container */}
      <div className="w-full max-w-md z-10">
        {/* Logo and Brand Title */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#10b981]/15 border border-[#10b981]/30 text-[#10b981] flex items-center justify-center font-bold text-lg mb-3 shadow-[0_0_20px_rgba(16,185,129,0.15)]">
            n8n
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">Create an Account</h1>
          <p className="text-xs text-slate-400 mt-1">Get started with your custom workflow engine</p>
        </div>

        {/* Card */}
        <div className="bg-[#151d18] border border-[#233128] rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-sm">
          {success ? (
            <div className="py-6 text-center flex flex-col items-center animate-fadeIn">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-4">
                <CheckIcon />
              </div>
              <h2 className="text-lg font-bold text-slate-100 mb-1">Registration Successful!</h2>
              <p className="text-xs text-slate-400 mb-6">Your account has been created. You can now start building workflows.</p>
              <Link
                href="/login"
                className="w-full py-2.5 px-4 rounded-lg bg-[#10b981] hover:bg-[#059669] text-black font-semibold text-xs transition-colors flex items-center justify-center shadow-lg"
              >
                Proceed to Sign In
              </Link>
            </div>
          ) : (
            <div>
              {/* Google OAuth Button Component */}
              <GoogleButton label="Continue with Google" />

              <div className="relative mb-5 flex items-center justify-center">
                <div className="border-t border-[#233128] w-full" />
                <span className="absolute bg-[#151d18] px-2 text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Or with email</span>
              </div>

              <form onSubmit={handleFormSubmit} noValidate className="space-y-4">


              {formError && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Full Name Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Full Name
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 pointer-events-none">
                    <UserIcon />
                  </div>
                  <input
                    type="text"
                    {...register('name')}
                    placeholder="Alex Mercer"
                    className="w-full bg-[#111613] border border-[#233128] focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981] text-slate-100 text-xs rounded-lg pl-10 pr-3 py-2.5 outline-none transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 pointer-events-none">
                    <MailIcon />
                  </div>
                  <input
                    type="email"
                    {...register('email')}
                    placeholder="alex@example.com"
                    className="w-full bg-[#111613] border border-[#233128] focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981] text-slate-100 text-xs rounded-lg pl-10 pr-3 py-2.5 outline-none transition-all placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 pointer-events-none">
                    <LockIcon />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('password')}
                    placeholder="At least 6 characters"
                    className="w-full bg-[#111613] border border-[#233128] focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981] text-slate-100 text-xs rounded-lg pl-10 pr-10 py-2.5 outline-none transition-all placeholder:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                  </button>
                </div>
                {/* Password strength meter */}
                {watchPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="h-1 w-full bg-[#111613] rounded-full overflow-hidden">
                      <div className={`h-full transition-all duration-300 ${strength.color} ${strength.width}`} />
                    </div>
                    <div className="flex justify-between items-center text-[10px] text-slate-400">
                      <span>Strength</span>
                      <span className="font-medium">{strength.label}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Confirm Password Field */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Confirm Password
                </label>
                <div className="relative flex items-center">
                  <div className="absolute left-3 pointer-events-none">
                    <LockIcon />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...register('confirmPassword')}
                    placeholder="Re-enter your password"
                    className={`w-full bg-[#111613] border text-slate-100 text-xs rounded-lg pl-10 pr-3 py-2.5 outline-none transition-all placeholder:text-slate-500 ${watchConfirmPassword && watchConfirmPassword !== watchPassword
                      ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500'
                      : 'border-[#233128] focus:border-[#10b981] focus:ring-1 focus:ring-[#10b981]'
                      }`}
                  />
                </div>
                {watchConfirmPassword && watchConfirmPassword !== watchPassword && (
                  <p className="text-[10px] text-red-400 mt-1">Passwords do not match</p>
                )}
              </div>

              {/* Terms & Conditions */}
              <div className="pt-1">
                <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-400 hover:text-slate-300">
                  <input
                    type="checkbox"
                    {...register('acceptTerms')}
                    className="w-4 h-4 mt-0.5 rounded bg-[#111613] border-[#233128] accent-[#10b981] cursor-pointer"
                  />
                  <span>
                    I agree to the{' '}
                    <a href="#terms" onClick={(e) => e.preventDefault()} className="text-[#10b981] hover:underline">
                      Terms of Service
                    </a>{' '}
                    and{' '}
                    <a href="#privacy" onClick={(e) => e.preventDefault()} className="text-[#10b981] hover:underline">
                      Privacy Policy
                    </a>
                  </span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className={`w-full py-2.5 px-4 rounded-lg font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-lg mt-2 ${isLoading
                  ? 'bg-emerald-700 text-white cursor-wait'
                  : 'bg-[#10b981] hover:bg-[#059669] text-black active:scale-[0.99]'
                  }`}
              >
                {isLoading ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-1 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <span>Create Account</span>
                )}
              </button>
            </form>
          </div>
          )}


          {/* Footer Navigation Switch */}
          <div className="mt-6 pt-5 border-t border-[#233128] text-center text-xs text-slate-400">
            Already have an account?{' '}
            <Link href="/login" className="text-[#10b981] font-semibold hover:underline">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
