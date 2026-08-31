import React from 'react';
import { UseFormRegister } from 'react-hook-form';
import { NodeFormValues } from './types';

interface ModalInputPanelProps {
  displayInputContext: any;
  register: UseFormRegister<NodeFormValues>;
}

export const ModalInputPanel: React.FC<ModalInputPanelProps> = ({
  displayInputContext,
  register,
}) => {
  return (
    <div className="col-span-3 border-r border-[#233229] bg-[#111713] p-4 flex flex-col overflow-y-auto">
      <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#1f2d24]">
        <span className="text-xs font-semibold text-slate-200 flex items-center gap-2">
          <span>📥 Input Data</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30">
            $input
          </span>
        </span>
      </div>

      {/* Input Context from Predecessor */}
      {displayInputContext !== undefined ? (
        <div className="flex-1 flex flex-col min-h-0 mb-4">
          <label className="text-[10px] font-mono text-slate-400 mb-1 block">
            Received from Previous Node
          </label>
          <pre className="flex-1 p-3 rounded-xl bg-[#070b09] border border-[#1d2b21] text-[11px] font-mono text-emerald-400 overflow-y-auto whitespace-pre-wrap break-all shadow-inner leading-relaxed">
            {JSON.stringify(displayInputContext, null, 2)}
          </pre>
        </div>
      ) : (
        <div className="p-3 mb-4 rounded-xl bg-[#0b100d] border border-[#1e2c22] text-[11px] text-slate-400">
          ⚡ No predecessor node connected. Using manual test payload below.
        </div>
      )}

      {/* Editable Test Payload */}
      <div className="mt-auto">
        <label className="text-[10px] font-mono text-slate-300 mb-1 block flex items-center justify-between">
          <span>Test Input JSON ($input)</span>
        </label>
        <textarea
          rows={6}
          {...register('payload')}
          className="w-full px-3 py-2 rounded-xl bg-[#070b09] border border-[#1f2c24] text-slate-200 font-mono text-[11px] focus:border-[#10b981] focus:outline-none resize-none leading-relaxed"
        />
      </div>
    </div>
  );
};
