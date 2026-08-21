'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useGoogleCallbackMutation } from '../../../../hooks/useAuth';
import Cookies from 'js-cookie';

function GoogleCallbackHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const code = searchParams.get('code');
  const googleCallbackMutation = useGoogleCallbackMutation();
  const hasTriggeredRef = useRef(false);

  useEffect(() => {
    if (!code) {
      router.replace('/login');
      return;
    }

    if (!hasTriggeredRef.current) {
      hasTriggeredRef.current = true;

      const processGoogleAuth = async () => {
        try {
          const res = await googleCallbackMutation.mutateAsync(code);
          if (res?.data?.accessToken) {
            Cookies.set('accessToken', res.data.accessToken, { expires: 7, path: '/' });
            if (typeof window !== 'undefined') {
              localStorage.setItem('accessToken', res.data.accessToken);
            }
          }
          window.location.href = '/';
        } catch (error) {
          console.error('Google OAuth callback failed:', error);
        }
      };

      processGoogleAuth();
    }
  }, [code]);

  if (googleCallbackMutation.isSuccess) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white p-4">
        <div className="text-center p-8 bg-slate-900 rounded-xl border border-emerald-800/50 shadow-2xl max-w-md w-full">
          <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto mb-4 text-xl flex items-center justify-center">
            ✓
          </div>
          <h2 className="text-xl font-semibold mb-2 text-emerald-200">Logged in successfully!</h2>
          <p className="text-slate-400 text-sm">Redirecting to application home...</p>
        </div>
      </div>
    );
  }

  if (googleCallbackMutation.isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white p-4">
        <div className="text-center p-8 bg-slate-900 rounded-xl border border-red-900/50 shadow-2xl max-w-md w-full">
          <div className="w-12 h-12 rounded-full bg-red-500/10 text-red-400 flex items-center justify-center mx-auto mb-4 text-xl flex items-center justify-center">
            ✕
          </div>
          <h2 className="text-xl font-semibold mb-2 text-red-200">Authentication Failed</h2>
          <p className="text-slate-400 text-sm mb-6">
            Failed to complete Google authentication. Please try signing in again.
          </p>
          <button
            onClick={() => {
              window.location.href = '/login';
            }}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-lg text-sm transition-colors shadow-md"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white p-4">
      <div className="text-center p-8 bg-slate-900 rounded-xl border border-slate-800 shadow-2xl max-w-md w-full">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2 text-slate-100">Authenticating with Google</h2>
        <p className="text-slate-400 text-sm">Please wait while we log you in and set up your session...</p>
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-slate-950 text-white">
          <div className="text-center">
            <p className="text-slate-400">Loading authentication...</p>
          </div>
        </div>
      }
    >
      <GoogleCallbackHandler />
    </Suspense>
  );
}
