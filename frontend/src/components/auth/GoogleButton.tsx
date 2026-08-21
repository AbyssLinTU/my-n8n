'use client';

import React from 'react';
import { GoogleIcon } from '../icons';

interface GoogleButtonProps {
  label?: string;
  className?: string;
}

export const GoogleButton: React.FC<GoogleButtonProps> = ({
  label = 'Continue with Google',
  className = '',
}) => {
  const handleGoogleLogin = () => {
    const backendUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
    window.location.href = `${backendUrl}/auth/google/url`;
  };

  return (
    <button
      type="button"
      onClick={handleGoogleLogin}
      className={`w-full mb-4 py-2.5 px-4 rounded-lg font-semibold text-xs transition-all flex items-center justify-center gap-2.5 bg-[#111613] hover:bg-[#18221b] border border-[#233128] text-slate-200 shadow-md active:scale-[0.99] ${className}`}
    >
      <GoogleIcon />
      <span>{label}</span>
    </button>
  );
};

export default GoogleButton;
