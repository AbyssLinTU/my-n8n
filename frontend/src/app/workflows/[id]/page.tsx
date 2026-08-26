'use client';

import React, { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Canvas from '../../../canvas/Canvas';
import { useAuth } from '../../../hooks/useAuth';
import { useWorkflowQuery } from '../../../hooks/useWorkflows';

export default function WorkflowDetailPage() {
  const params = useParams();
  const router = useRouter();
  const workflowId = Array.isArray(params?.id) ? params.id[0] : params?.id as string;

  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const { data: workflowRes, isLoading: isWorkflowLoading, isError } = useWorkflowQuery(
    workflowId || '',
    { enabled: Boolean(workflowId) }
  );

  // Client-side authentication guard
  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
      router.push('/login');
    }
  }, [isAuthLoading, isAuthenticated, router]);

  if (isAuthLoading || (isWorkflowLoading && workflowId)) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-[#0f1411] text-slate-100 font-sans">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10b981]/15 text-[#10b981] flex items-center justify-center font-bold text-base animate-pulse">
            ⚡
          </div>
          <span className="text-xs text-slate-400 font-mono">Loading workflow from backend...</span>
        </div>
      </div>
    );
  }

  return (
    <Canvas
      workflowId={workflowId}
      onBackToDashboard={() => router.push('/')}
    />
  );
}
