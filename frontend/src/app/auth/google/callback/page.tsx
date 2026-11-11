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
      <StatusScreen
        tone="success"
        icon="✓"
        title="Logged in successfully"
        description="Redirecting to application home..."
      />
    );
  }

  if (googleCallbackMutation.isError) {
    return (
      <StatusScreen
        tone="danger"
        icon="✕"
        title="Authentication failed"
        description="Failed to complete Google authentication. Please try signing in again."
        action={
          <button
            onClick={() => {
              window.location.href = '/login';
            }}
            className="w-full py-2.5 px-4 rounded-md bg-accent hover:bg-accent-hover text-white font-semibold text-xs shadow-lg transition-colors"
          >
            Back to login
          </button>
        }
      />
    );
  }

  return (
    <StatusScreen
      tone="loading"
      title="Authenticating with Google"
      description="Please wait while we log you in and set up your session..."
    />
  );
}

type StatusTone = 'loading' | 'success' | 'danger';

const toneClasses: Record<StatusTone, { ring: string; badge: string; title: string }> = {
  loading: {
    ring: 'border-accent border-t-transparent animate-spin',
    badge: '',
    title: 'text-fg',
  },
  success: {
    ring: '',
    badge: 'bg-success/10 text-success',
    title: 'text-success',
  },
  danger: {
    ring: '',
    badge: 'bg-danger/10 text-danger',
    title: 'text-danger',
  },
};

function StatusScreen({
  tone,
  icon,
  title,
  description,
  action,
}: {
  tone: StatusTone;
  icon?: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  const classes = toneClasses[tone];
  return (
    <div className="relative min-h-screen w-full bg-bg text-fg flex flex-col items-center justify-center p-4 font-sans overflow-hidden">
      <div
        className="absolute inset-0 opacity-20 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(rgba(16, 185, 129, 0.25) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div className="relative text-center p-8 bg-surface-1 rounded-lg border border-border shadow-lg max-w-md w-full">
        {tone === 'loading' ? (
          <div className={`w-12 h-12 rounded-full border-4 mx-auto mb-5 ${classes.ring}`} />
        ) : (
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-5 text-xl font-bold ${classes.badge}`}
          >
            {icon}
          </div>
        )}
        <h2 className={`text-lg font-semibold mb-2 ${classes.title}`}>{title}</h2>
        <p className="text-muted text-sm leading-relaxed">{description}</p>
        {action && <div className="mt-6">{action}</div>}
      </div>
    </div>
  );
}

export default function GoogleCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-bg text-muted font-sans">
          <p className="text-sm">Loading authentication...</p>
        </div>
      }
    >
      <GoogleCallbackHandler />
    </Suspense>
  );
}
