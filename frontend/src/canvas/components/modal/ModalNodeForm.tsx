import React, { useState } from 'react';
import { UseFormRegister, UseFormWatch, UseFormSetValue, UseFormGetValues } from 'react-hook-form';
import { NodeTypeCategory } from '../../utils/nodeRunner';
import { KeyIcon, PlayIcon } from '../../../components/icons';
import { NodeFormValues } from './types';

export interface ModalNodeFormProps {
  category: NodeTypeCategory;
  register: UseFormRegister<NodeFormValues>;
  watch: UseFormWatch<NodeFormValues>;
  setValue?: UseFormSetValue<NodeFormValues>;
  getValues?: UseFormGetValues<NodeFormValues>;
  isExecuting: boolean;
  onRunTest: () => void;
  activeField?: keyof NodeFormValues;
  onFieldFocus?: (field: keyof NodeFormValues) => void;
}

export const ModalNodeForm: React.FC<ModalNodeFormProps> = ({
  category,
  register,
  watch,
  setValue,
  getValues,
  isExecuting,
  onRunTest,
  activeField,
  onFieldFocus,
}) => {
  const method = watch('method');
  const [dragOverField, setDragOverField] = useState<keyof NodeFormValues | null>(null);

  const handleDrop = (
    fieldName: keyof NodeFormValues,
    e: React.DragEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    e.preventDefault();
    setDragOverField(null);
    const expr = e.dataTransfer.getData('application/x-n8n-path') || e.dataTransfer.getData('text/plain');
    if (!expr) return;

    const target = e.currentTarget;
    const start = target.selectionStart ?? target.value.length;
    const end = target.selectionEnd ?? target.value.length;
    const currentVal = (getValues ? getValues(fieldName) : target.value) || '';
    const newVal = currentVal.slice(0, start) + expr + currentVal.slice(end);

    if (setValue) {
      setValue(fieldName, newVal, { shouldDirty: true, shouldTouch: true });
    } else {
      target.value = newVal;
    }
  };

  const getDropClasses = (fieldName: keyof NodeFormValues) =>
    dragOverField === fieldName
      ? 'ring-2 ring-emerald-400 border-emerald-400 bg-emerald-950/20'
      : activeField === fieldName
      ? 'border-accent/60'
      : 'border-border';

  return (
    <div className="col-span-4 p-5 flex flex-col overflow-y-auto space-y-4 bg-bg">
      <div>
        <label className="text-[11px] font-medium text-slate-300 mb-1 block">
          Node Title / Label
        </label>
        <input
          type="text"
          {...register('label')}
          onFocus={() => onFieldFocus?.('label')}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOverField('label');
          }}
          onDragLeave={() => setDragOverField(null)}
          onDrop={(e) => handleDrop('label', e)}
          placeholder="e.g. Filter Payload or Fetch Users"
          className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
            'label'
          )}`}
        />
      </div>

      {category === 'router' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Property Path ($input path or expression)
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="status or {{$input.data.id}}"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Comparison Operator
            </label>
            <select
              {...register('method')}
              onFocus={() => onFieldFocus?.('method')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="equals">Equals (==)</option>
              <option value="greater_than">Greater Than (&gt;)</option>
              <option value="less_than">Less Than (&lt;)</option>
              <option value="contains">Contains String</option>
              <option value="is_truthy">Is Truthy (Not Null/Empty)</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Target Value
            </label>
            <input
              type="text"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="200"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
        </div>
      ) : category === 'telegram' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-blue-400" />
              <span>Bot Token</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Chat ID
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="@my_channel or 123456789"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Message Template
            </label>
            <textarea
              rows={6}
              {...register('prompt')}
              onFocus={() => onFieldFocus?.('prompt')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('prompt');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('prompt', e)}
              placeholder="New notification received: {{$input.title}}"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 text-xs focus:border-accent focus:outline-none resize-none font-mono transition-all ${getDropClasses(
                'prompt'
              )}`}
            />
          </div>
        </div>
      ) : category === 'postgres' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Connection String (your local database)</span>
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              placeholder="postgresql://user:password@localhost:5432/mydb"
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">Operation</label>
            <select
              {...register('method')}
              onFocus={() => onFieldFocus?.('method')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="select_all">Select all rows</option>
              <option value="select_by_column">Select rows where column = value</option>
              <option value="count">Count rows</option>
              <option value="insert">Insert row (JSON payload)</option>
              <option value="update">Update rows where column = value (JSON payload)</option>
              <option value="delete">Delete rows where column = value</option>
              <option value="raw">Raw SQL</option>
            </select>
          </div>
          {method !== 'raw' && (
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">Table</label>
              <input
                type="text"
                {...register('table')}
                onFocus={() => onFieldFocus?.('table')}
                placeholder="users"
                className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none"
              />
            </div>
          )}
          {(method === 'select_by_column' || method === 'update' || method === 'delete') && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-medium text-slate-300 mb-1 block">Column</label>
                <input
                  type="text"
                  {...register('column')}
                  onFocus={() => onFieldFocus?.('column')}
                  placeholder="id"
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-300 mb-1 block">Value</label>
                <input
                  type="text"
                  {...register('value')}
                  onFocus={() => onFieldFocus?.('value')}
                  placeholder="{{$input.id}}"
                  className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none"
                />
              </div>
            </div>
          )}
          {(method === 'insert' || method === 'update') && (
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">Row fields (JSON object)</label>
              <textarea
                rows={5}
                {...register('payload')}
                onFocus={() => onFieldFocus?.('payload')}
                placeholder={'{"name": "{{$input.name}}", "qty": 2}'}
                className="w-full p-3.5 rounded-xl bg-bg border border-border text-blue-300 font-mono text-xs focus:border-blue-500 focus:outline-none resize-none"
              />
            </div>
          )}
          {method === 'raw' && (
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">SQL Query</label>
              <textarea
                rows={8}
                {...register('code')}
                onFocus={() => onFieldFocus?.('code')}
                placeholder="SELECT * FROM users WHERE id = {{$input.id}};"
                className="w-full p-3.5 rounded-xl bg-bg border border-border text-blue-300 font-mono text-xs focus:border-blue-500 focus:outline-none resize-none leading-relaxed"
              />
            </div>
          )}
        </div>
      ) : category === 'code' ? (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-medium text-purple-300">JavaScript Code</label>
            <span className="text-[10px] font-mono text-slate-400">
              Variables available: $input, $json, $node
            </span>
          </div>
          <textarea
            rows={14}
            {...register('code')}
            onFocus={() => onFieldFocus?.('code')}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOverField('code');
            }}
            onDragLeave={() => setDragOverField(null)}
            onDrop={(e) => handleDrop('code', e)}
            placeholder="return { processed: true, data: $input };"
            className={`w-full flex-1 p-3.5 rounded-xl bg-bg border text-purple-300 font-mono text-xs focus:border-purple-500 focus:outline-none resize-none leading-relaxed shadow-inner transition-all ${getDropClasses(
              'code'
            )}`}
          />
        </div>
      ) : category === 'agent' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>API Key (OpenAI sk-... или Gemini AIza...)</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="sk-proj-..."
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">Model</label>
            <select
              {...register('model')}
              onFocus={() => onFieldFocus?.('model')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="">Auto (by key prefix)</option>
              <optgroup label="OpenAI (sk-...)">
                <option value="gpt-6-astra">gpt-6-astra</option>
                <option value="gpt-6.1-sol">gpt-6.1-sol</option>
                <option value="gpt-6.1-terra">gpt-6.1-terra</option>
                <option value="gpt-6-luna">gpt-6-luna</option>
              </optgroup>
              <optgroup label="Google Gemini (AIza...)">
                <option value="gemini-3.8-flash">gemini-3.8-flash</option>
                <option value="gemini-3.6-flash">gemini-3.6-flash</option>
                <option value="gemini-3.5-flash-lite">gemini-3.5-flash-lite</option>
                <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite</option>
                <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview</option>
                <option value="gemini-3-flash-preview">gemini-3-flash-preview</option>
                <option value="gemini-2.5-flash-lite">gemini-2.5-flash-lite</option>
              </optgroup>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              System Prompt &amp; Context Template
            </label>
            <textarea
              rows={6}
              {...register('prompt')}
              onFocus={() => onFieldFocus?.('prompt')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('prompt');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('prompt', e)}
              placeholder="Instructions for AI Agent with context {{$input.user}}..."
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'prompt'
              )}`}
            />
          </div>
        </div>
      ) : category === 'transform' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Operation Mode
            </label>
            <select
              {...register('method')}
              onFocus={() => onFieldFocus?.('method')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="map">Map Array</option>
              <option value="pick">Pick Fields</option>
              <option value="flatten">Flatten Array</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Fields to Pick (comma-separated)
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="id, name, email"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              JSON Mapping Template
            </label>
            <textarea
              rows={6}
              {...register('code')}
              onFocus={() => onFieldFocus?.('code')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('code');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('code', e)}
              placeholder="return { id: $input.id, active: true };"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'code'
              )}`}
            />
          </div>
        </div>
      ) : category === 'crypto' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Operation
            </label>
            <select
              {...register('method')}
              onFocus={() => onFieldFocus?.('method')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="SHA256">SHA-256</option>
              <option value="SHA512">SHA-512</option>
              <option value="MD5">MD5</option>
              <option value="HMAC-SHA256">HMAC-SHA256</option>
              <option value="BASE64_ENCODE">Base64 Encode</option>
              <option value="BASE64_DECODE">Base64 Decode</option>
              <option value="UUID">UUID v4</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Secret Key (HMAC)</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="hmac_secret_key"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Input Value Template
            </label>
            <textarea
              rows={4}
              {...register('prompt')}
              onFocus={() => onFieldFocus?.('prompt')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('prompt');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('prompt', e)}
              placeholder="{{$input.token}} or raw payload"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'prompt'
              )}`}
            />
          </div>
        </div>
      ) : category === 'slack' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Channel / Target
            </label>
            <input
              type="text"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="#alerts or general"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Webhook URL
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="https://hooks.slack.com/services/..."
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Message / Block Template
            </label>
            <textarea
              rows={6}
              {...register('prompt')}
              onFocus={() => onFieldFocus?.('prompt')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('prompt');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('prompt', e)}
              placeholder="Deployment status: {{$input.status}}"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'prompt'
              )}`}
            />
          </div>
        </div>
      ) : category === 'email' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Recipient Email
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="user@example.com or {{$input.user.email}}"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Subject Line
            </label>
            <input
              type="text"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="Alert: {{$input.event}}"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Email Body Template
            </label>
            <textarea
              rows={6}
              {...register('prompt')}
              onFocus={() => onFieldFocus?.('prompt')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('prompt');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('prompt', e)}
              placeholder="Summary data: {{$input.summary}}"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'prompt'
              )}`}
            />
          </div>
        </div>
      ) : category === 'delay' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Delay Duration (milliseconds)
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="1000"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Pass-through Note
            </label>
            <textarea
              rows={4}
              {...register('prompt')}
              onFocus={() => onFieldFocus?.('prompt')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('prompt');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('prompt', e)}
              placeholder="Delay before executing next downstream step"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'prompt'
              )}`}
            />
          </div>
        </div>
      ) : category === 'merge' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Merge Strategy
            </label>
            <select
              {...register('method')}
              onFocus={() => onFieldFocus?.('method')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="combine">Combine Objects</option>
              <option value="append">Append Arrays</option>
              <option value="summary">Keyed Summary</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Filter / Merge Key
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="id or join_key"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
        </div>
      ) : category === 'trigger' ? (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Trigger Source
            </label>
            <select
              {...register('method')}
              onFocus={() => onFieldFocus?.('method')}
              className="w-full px-3 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
            >
              <option value="webhook">Webhook Endpoint</option>
              <option value="cron">Scheduled Cron</option>
              <option value="manual">Manual Trigger</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Schedule / Path
            </label>
            <input
              type="text"
              {...register('url')}
              onFocus={() => onFieldFocus?.('url')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('url');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('url', e)}
              placeholder="/webhook/v1 or 0 * * * *"
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'url'
              )}`}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 block">
              Mock Event Payload
            </label>
            <textarea
              rows={5}
              {...register('payload')}
              onFocus={() => onFieldFocus?.('payload')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('payload');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('payload', e)}
              placeholder="{'event': 'user.created'}"
              className={`w-full p-3 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                'payload'
              )}`}
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div>
            <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
              <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
              <span>Authorization Token / API Key</span>
            </label>
            <input
              type="password"
              {...register('apiKey')}
              onFocus={() => onFieldFocus?.('apiKey')}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverField('apiKey');
              }}
              onDragLeave={() => setDragOverField(null)}
              onDrop={(e) => handleDrop('apiKey', e)}
              placeholder="Bearer token or API Key..."
              className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                'apiKey'
              )}`}
            />
          </div>
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">Method</label>
              <select
                {...register('method')}
                onFocus={() => onFieldFocus?.('method')}
                className="w-full px-2 py-2 rounded-xl bg-bg border border-border text-slate-100 text-xs font-mono font-bold focus:border-accent focus:outline-none"
              >
                <option value="GET">GET</option>
                <option value="POST">POST</option>
                <option value="PUT">PUT</option>
                <option value="DELETE">DELETE</option>
                <option value="PATCH">PATCH</option>
              </select>
            </div>
            <div className="col-span-3">
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">
                Endpoint URL
              </label>
              <input
                type="text"
                {...register('url')}
                onFocus={() => onFieldFocus?.('url')}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverField('url');
                }}
                onDragLeave={() => setDragOverField(null)}
                onDrop={(e) => handleDrop('url', e)}
                placeholder="https://api.example.com/posts/{{$input.id}}"
                className={`w-full px-3 py-2 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none transition-all ${getDropClasses(
                  'url'
                )}`}
              />
            </div>
          </div>

          {method !== 'GET' && (
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">
                JSON Request Body
              </label>
              <textarea
                rows={5}
                {...register('payload')}
                onFocus={() => onFieldFocus?.('payload')}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverField('payload');
                }}
                onDragLeave={() => setDragOverField(null)}
                onDrop={(e) => handleDrop('payload', e)}
                className={`w-full p-3 rounded-xl bg-bg border text-slate-100 font-mono text-xs focus:border-accent focus:outline-none resize-none transition-all ${getDropClasses(
                  'payload'
                )}`}
              />
            </div>
          )}
        </div>
      )}

      <div className="pt-3 border-t border-border flex items-center justify-between mt-auto">
        <span className="text-[11px] font-medium text-slate-400">
          Execute node logic with current input:
        </span>
        <button
          type="button"
          onClick={onRunTest}
          disabled={isExecuting}
          className="px-5 py-2 rounded-xl bg-accent hover:bg-accent-hover text-black font-semibold text-xs inline-flex items-center gap-2 transition-all shadow-md shadow-accent/20 disabled:opacity-50"
        >
          {isExecuting ? (
            <svg
              className="w-3.5 h-3.5 animate-spin text-black"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <PlayIcon className="w-3.5 h-3.5 fill-black" />
          )}
          <span>{isExecuting ? 'Running Step...' : 'Run Test Step'}</span>
        </button>
      </div>
    </div>
  );
};