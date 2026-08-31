import React from 'react';
import { UseFormRegister, UseFormWatch } from 'react-hook-form';
import { NodeTypeCategory } from '../../utils/nodeRunner';
import { KeyIcon, PlayIcon } from '../../../components/icons';
import { NodeFormValues } from './types';

interface ModalNodeFormProps {
  category: NodeTypeCategory;
  register: UseFormRegister<NodeFormValues>;
  watch: UseFormWatch<NodeFormValues>;
  isExecuting: boolean;
  onRunTest: () => void;
}

export const ModalNodeForm: React.FC<ModalNodeFormProps> = ({
  category,
  register,
  watch,
  isExecuting,
  onRunTest,
}) => {
  const method = watch('method');

  return (
    <div className="col-span-6 p-5 flex flex-col overflow-y-auto space-y-4 bg-[#121915]">
      <div>
        <label className="text-[11px] font-medium text-slate-300 mb-1 block">Node Title / Label</label>
        <input
          type="text"
          {...register('label')}
          placeholder="e.g. Filter Payload or Fetch Users"
          className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs focus:border-[#10b981] focus:outline-none"
        />
      </div>

      {category === 'router' ? (
        /* ROUTER / IF LOGIC MODE */
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Property to Check from $input (e.g. status, id, user.email)
            </label>
            <input
              type="text"
              {...register('url')}
              placeholder="status"
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">Comparison Operator</label>
            <select
              {...register('method')}
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs font-mono font-bold focus:border-[#10b981] focus:outline-none"
            >
              <option value="equals">Equals (==)</option>
              <option value="greater_than">Greater Than (&gt;)</option>
              <option value="contains">Contains String</option>
              <option value="is_truthy">Is Truthy (Not Null/Empty)</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">Target Comparison Value</label>
            <input
              type="text"
              {...register('apiKey')}
              placeholder="200"
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
        </div>
      ) : category === 'telegram' ? (
        /* TELEGRAM BOT MODE */
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>Telegram Bot API Token (from @BotFather)</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Target Chat ID or Channel (@username)
            </label>
            <input
              type="text"
              {...register('url')}
              placeholder="@my_channel or 123456789"
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Message Template (supports {"{{$input}}"})
            </label>
            <textarea
              rows={6}
              {...register('prompt')}
              placeholder="New notification received: {{$input.title}}"
              className="w-full p-3 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs focus:border-[#10b981] focus:outline-none resize-none font-mono"
            />
          </div>
        </div>
      ) : category === 'postgres' ? (
        /* POSTGRESQL MODE */
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Database Connection String / Host</span>
            </label>
            <input
              type="text"
              {...register('url')}
              placeholder="postgresql://user:password@localhost:5432/mydb"
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              SQL Query (supports {"{{$input.id}}"})
            </label>
            <textarea
              rows={8}
              {...register('code')}
              placeholder="SELECT * FROM users WHERE id = {{$input.id}};"
              className="w-full p-3.5 rounded-xl bg-[#090d0a] border border-[#27382e] text-blue-300 font-mono text-xs focus:border-blue-500 focus:outline-none resize-none leading-relaxed shadow-inner"
            />
          </div>
        </div>
      ) : category === 'code' ? (
        /* JAVASCRIPT CODE MODE */
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-medium text-purple-300">JavaScript Code Editor</label>
            <span className="text-[10px] font-mono text-[#a0a0a0]">Variables available: $input, $json</span>
          </div>
          <textarea
            rows={14}
            {...register('code')}
            placeholder="// Custom JS Code..."
            className="w-full flex-1 p-3.5 rounded-xl bg-[#090d0a] border border-[#27382e] text-purple-300 font-mono text-xs focus:border-purple-500 focus:outline-none resize-none leading-relaxed shadow-inner"
          />
        </div>
      ) : category === 'agent' ? (
        /* AI AGENT MODE */
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>API Key / Secret Token</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              placeholder="sk-proj-..."
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">System Prompt Instructions</label>
            <textarea
              rows={6}
              {...register('prompt')}
              placeholder="Instructions for AI Agent..."
              className="w-full p-3 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs focus:border-[#10b981] focus:outline-none resize-none"
            />
          </div>
        </div>
      ) : (
        /* HTTP API MODE */
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Authorization Token / API Key</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              placeholder="Bearer token or API Key..."
              className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">Method</label>
              <select
                {...register('method')}
                className="w-full px-2 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs font-mono font-bold focus:border-[#10b981] focus:outline-none"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
              </select>
            </div>
            <div className="col-span-3">
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">Endpoint URL</label>
              <input
                type="text"
                {...register('url')}
                placeholder="https://api.example.com/posts/{{$input.id}}"
                className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
              />
            </div>
          </div>

          {method !== 'GET' && (
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">JSON Request Body</label>
              <textarea
                rows={5}
                {...register('payload')}
                className="w-full p-3 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none resize-none"
              />
            </div>
          )}
        </div>
      )}

      {/* TEST RUN BUTTON */}
      <div className="pt-3 border-t border-[#233229] flex items-center justify-between mt-auto">
        <span className="text-[11px] font-medium text-slate-400">Execute node logic with current input:</span>
        <button
          type="button"
          onClick={onRunTest}
          disabled={isExecuting}
          className="px-5 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black font-semibold text-xs inline-flex items-center gap-2 transition-all shadow-md shadow-[#10b981]/20 disabled:opacity-50"
        >
          {isExecuting ? <span className="animate-spin">⏳</span> : <PlayIcon className="w-3.5 h-3.5 fill-black" />}
          <span>{isExecuting ? 'Running Step...' : 'Run Test Step'}</span>
        </button>
      </div>
    </div>
  );
};
