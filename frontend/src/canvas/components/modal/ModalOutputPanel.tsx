import React, { useState } from 'react';
import { JsonTreeNode } from './ModalInputPanel';

interface ModalOutputPanelProps {
  status: string | number;
  testResult: any;
}

export const ModalOutputPanel: React.FC<ModalOutputPanelProps> = ({ status, testResult }) => {
  const [viewMode, setViewMode] = useState<'tree' | 'raw'>('tree');
  const [copied, setCopied] = useState(false);

  const isSuccess =
    status === 200 || status === 201 || status === '200' || status === '201';
  const isExecuting = status === 'Executing...';

  const handleCopy = () => {
    if (!testResult) return;
    const text = typeof testResult === 'string' ? testResult : JSON.stringify(testResult, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="col-span-4 border-l border-border bg-bg p-3.5 flex flex-col min-h-0 overflow-hidden">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-surface-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-200">Output Data</span>
          {status !== undefined && status !== '' && (
            <span
              className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                isExecuting
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/30 animate-pulse'
                  : isSuccess
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
              }`}
            >
              {status}
            </span>
          )}
        </div>

        {testResult && (
          <div className="flex items-center gap-1.5">
            <div className="flex rounded-lg bg-surface-1 p-0.5 border border-border">
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                  viewMode === 'tree'
                    ? 'bg-surface-3 text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tree
              </button>
              <button
                type="button"
                onClick={() => setViewMode('raw')}
                className={`px-1.5 py-0.5 rounded text-[10px] font-mono transition-colors ${
                  viewMode === 'raw'
                    ? 'bg-surface-3 text-emerald-400 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                JSON
              </button>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="px-2 py-0.5 rounded text-[10px] font-mono text-slate-300 hover:text-white bg-surface-2 hover:bg-surface-3 border border-border transition-colors"
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        )}
      </div>

      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        {testResult ? (
          viewMode === 'tree' ? (
            <div className="flex-1 p-2 rounded-xl bg-surface-1 border border-surface-2 overflow-y-auto shadow-inner">
              <JsonTreeNode
                data={testResult}
                path={[]}
                rootPrefix="$node"
                depth={0}
              />
            </div>
          ) : (
            <pre className="flex-1 p-3 rounded-xl bg-surface-1 border border-surface-2 text-[11px] font-mono text-emerald-400 overflow-y-auto whitespace-pre-wrap break-all shadow-inner leading-relaxed">
              {JSON.stringify(testResult, null, 2)}
            </pre>
          )
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-slate-500 text-xs border border-dashed border-border rounded-xl">
            <span>Execution output will appear here after clicking &quot;Run Test Step&quot;.</span>
          </div>
        )}
      </div>
    </div>
  );
};