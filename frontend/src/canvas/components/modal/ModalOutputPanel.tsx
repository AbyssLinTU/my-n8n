import React from 'react';

interface ModalOutputPanelProps {
  status: string | number;
  testResult: any;
}

export const ModalOutputPanel: React.FC<ModalOutputPanelProps> = ({ status, testResult }) => {
  return (
    <div className="col-span-3 border-l border-[#233229] bg-[#111713] p-4 flex flex-col overflow-y-auto">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1f2d24]">
        <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
          <span>📤 Output Data</span>
        </span>
        {status && (
          <span
            className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
              status === 200 || status === 201 || status === '200'
                ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
            }`}
          >
            Status: {status}
          </span>
        )}
      </div>

      {testResult ? (
        <pre className="flex-1 p-3 rounded-xl bg-[#070b09] border border-[#1d2b21] text-[11px] font-mono text-emerald-400 overflow-y-auto whitespace-pre-wrap break-all shadow-inner leading-relaxed">
          {JSON.stringify(testResult, null, 2)}
        </pre>
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center p-4 text-center text-slate-500 text-xs border border-dashed border-[#233229] rounded-xl">
          <span>⚡ Execution output will appear here after clicking &quot;Run Test Step&quot;.</span>
        </div>
      )}
    </div>
  );
};
