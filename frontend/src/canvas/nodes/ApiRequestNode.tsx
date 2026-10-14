import React, { useState } from 'react';
import { Handle, Position } from '@xyflow/react';
import { GlobeIcon, PlayIcon, CheckIcon } from '../../components/icons';

export interface ApiNodeData {
  label?: string;
  url?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: string;
  body?: string;
  responseOutput?: any;
  status?: number | string;
  isExecuting?: boolean;
}

export const ApiRequestNode = ({ data, selected }: { data: ApiNodeData; selected?: boolean }) => {
  const [method, setMethodState] = useState<'GET' | 'POST' | 'PUT' | 'DELETE'>(data.method || 'GET');
  const [url, setUrlState] = useState<string>(data.url || 'https://jsonplaceholder.typicode.com/posts/1');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [localResponse, setLocalResponse] = useState<any>(null);
  const [localStatus, setLocalStatus] = useState<string | number>('');

  const response = (data as any).lastResult || data.responseOutput || localResponse;
  const status = (data as any).lastStatus || data.status || localStatus;

  // Sync internal state if node data updates from outside (e.g. NodeConfigModal)
  React.useEffect(() => {
    if (data.url) setUrlState(data.url);
    if (data.method) setMethodState(data.method);
  }, [data.url, data.method]);

  const setUrl = (newUrl: string) => {
    setUrlState(newUrl);
    data.url = newUrl;
  };

  const setMethod = (newMethod: 'GET' | 'POST' | 'PUT' | 'DELETE') => {
    setMethodState(newMethod);
    data.method = newMethod;
  };

  const methodColors = {
    GET: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
    POST: 'bg-blue-500/20 text-blue-400 border-blue-500/40',
    PUT: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
    DELETE: 'bg-rose-500/20 text-rose-400 border-rose-500/40',
  };

  const handleTestCall = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsExecuting(true);
    setLocalStatus('Sending...');

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json();
      setLocalStatus(res.status);
      setLocalResponse(json);
      (data as any).lastResult = json;
      (data as any).lastStatus = res.status;
    } catch (err: any) {
      setLocalStatus('Error');
      setLocalResponse({ error: err.message || 'Failed to execute request' });
    } finally {
      setIsExecuting(false);
    }
  };

  const isExecutingActive = isExecuting || Boolean(data.isExecuting);

  return (
    <div
      className={`w-[310px] rounded-xl bg-surface-1 border transition-all duration-200 shadow-xl overflow-hidden relative ${isExecutingActive
          ? 'border-accent ring-4 ring-accent/50 bg-surface-2 scale-[1.01] shadow-[0_0_20px_rgba(16,185,129,0.4)]'
          : selected
            ? 'border-accent ring-2 ring-accent/40'
            : 'border-border-strong hover:border-border-strong'
        }`}
    >
      {isExecutingActive && (
        <div className="absolute top-2 right-14 bg-accent text-black font-extrabold text-[8px] font-mono px-2 py-0.5 rounded-full animate-bounce shadow z-20">
          EXECUTING...
        </div>
      )}
      {/* Target Connection Handle (Input from Previous Node) */}
      <Handle
        type="target"
        position={Position.Left}
        className="!w-3 !h-3 !bg-accent !border-2 !border-bg"
        title="Input Data Handle"
      />

      {/* Node Header */}
      <div className="p-3 bg-bg border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-surface-1 border border-border-strong flex items-center justify-center text-accent">
            <GlobeIcon className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-semibold block">
              HTTP REQUEST NODE
            </span>
            <h3 className="text-xs font-semibold text-slate-100">{data.label || 'API Request'}</h3>
          </div>
        </div>

        {/* Method Badge Select */}
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value as any)}
          className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${methodColors[method]} bg-surface-1 focus:outline-none cursor-pointer`}
          onClick={(e) => e.stopPropagation()}
        >
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>

      {/* Body / Configuration Form */}
      <div className="p-3 space-y-2.5 text-xs">
        <div>
          <label className="text-[10px] font-medium text-slate-400 mb-1 block">Request URL</label>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onClick={(e) => e.stopPropagation()}
            placeholder="https://api.example.com/data"
            className="w-full px-2.5 py-1.5 rounded bg-bg border border-border-strong text-slate-200 text-[11px] font-mono focus:border-accent focus:outline-none"
          />
        </div>

        {/* Action Button & Status */}
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={handleTestCall}
            disabled={isExecuting}
            className="px-3 py-1 rounded bg-accent hover:bg-accent-hover text-black font-semibold text-[11px] flex items-center gap-1.5 transition-all shadow disabled:opacity-50"
          >
            {isExecuting ? (
              <span className="animate-spin">⏳</span>
            ) : (
              <PlayIcon className="w-3 h-3 fill-black" />
            )}
            <span>{isExecuting ? 'Sending...' : 'Test Request'}</span>
          </button>

          {status && (
            <span
              className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${status === 200 || status === 201
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                }`}
            >
              Status: {status}
            </span>
          )}
        </div>

        {/* Output Data Preview */}
        {response && (
          <div className="mt-2 pt-2 border-t border-border">
            <span className="text-[10px] font-mono text-emerald-400 font-semibold block mb-1 flex items-center gap-1">
              <CheckIcon className="w-3 h-3" /> Output Payload:
            </span>
            <pre className="p-2 rounded bg-bg border border-surface-2 text-[10px] font-mono text-slate-300 max-h-24 overflow-y-auto whitespace-pre-wrap break-all">
              {JSON.stringify(response, null, 2)}
            </pre>
          </div>
        )}
      </div>

      {/* Source Connection Handle (Output to Next Node) */}
      <Handle
        type="source"
        position={Position.Right}
        className="!w-3 !h-3 !bg-accent !border-2 !border-bg"
        title="Output Data Handle"
      />
    </div>
  );
};
