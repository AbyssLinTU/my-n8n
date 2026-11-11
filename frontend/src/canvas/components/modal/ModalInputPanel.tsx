import React, { useState } from 'react';
import { UseFormRegister } from 'react-hook-form';
import { NodeFormValues } from './types';

export interface ModalInputPanelProps {
  displayInputContext: any;
  register: UseFormRegister<NodeFormValues>;
  globalExecutionState?: Record<string, any>;
  currentNodeId?: string;
  onInsertExpression?: (expression: string) => void;
}

interface JsonTreeNodeProps {
  data: any;
  label?: string | number;
  path: (string | number)[];
  rootPrefix: string;
  onInsert?: (expression: string) => void;
  depth?: number;
}

export const JsonTreeNode: React.FC<JsonTreeNodeProps> = ({
  data,
  label,
  path,
  rootPrefix,
  onInsert,
  depth = 0,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(depth < 2);
  const isObject = data !== null && typeof data === 'object' && !Array.isArray(data);
  const isArray = Array.isArray(data);
  const isContainer = isObject || isArray;

  const expression = path.length > 0 ? `{{${rootPrefix}.${path.join('.')}}}` : `{{${rootPrefix}}}`;

  const renderValueBadge = () => {
    if (data === null) {
      return <span className="text-zinc-500 font-mono text-[10px]">null</span>;
    }
    if (data === undefined) {
      return <span className="text-zinc-500 font-mono text-[10px]">undefined</span>;
    }
    if (typeof data === 'boolean') {
      return <span className="text-amber-400 font-mono text-[10px]">{String(data)}</span>;
    }
    if (typeof data === 'number') {
      return <span className="text-cyan-400 font-mono text-[10px]">{data}</span>;
    }
    if (typeof data === 'string') {
      return (
        <span className="text-emerald-300 font-mono text-[10px] truncate max-w-[260px]" title={data}>
          &quot;{data}&quot;
        </span>
      );
    }
    if (isArray) {
      return <span className="text-slate-400 font-mono text-[10px]">[{data.length}]</span>;
    }
    if (isObject) {
      return <span className="text-slate-400 font-mono text-[10px]">{"{" + Object.keys(data).length + "}"}</span>;
    }
    return <span className="text-slate-300 font-mono text-[10px]">{String(data)}</span>;
  };

  return (
    <div className="flex flex-col text-xs select-none">
      <div
        draggable
        onDragStart={(e) => {
          e.dataTransfer.setData('text/plain', expression);
          e.dataTransfer.setData('application/x-n8n-path', expression);
          e.dataTransfer.effectAllowed = 'copy';
        }}
        onClick={() => {
          if (isContainer) {
            setIsExpanded((prev) => !prev);
          } else {
            onInsert?.(expression);
          }
        }}
        className="group flex items-center justify-between py-1 px-1.5 rounded hover:bg-surface-2 cursor-grab active:cursor-grabbing transition-colors"
        style={{ paddingLeft: `${depth * 12 + 6}px` }}
      >
        <div className="flex items-center gap-1.5 min-w-0">
          {isContainer ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded((prev) => !prev);
              }}
              className="w-3.5 h-3.5 flex items-center justify-center text-slate-400 hover:text-slate-200"
            >
              <svg
                className={`w-3 h-3 transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>
          ) : (
            <span className="w-3.5 h-3.5 inline-block" />
          )}

          {label !== undefined && (
            <span className="font-mono text-[11px] text-slate-300 font-medium truncate">
              {label}:
            </span>
          )}

          {renderValueBadge()}
        </div>

        <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
          <span className="text-[9px] font-mono text-slate-400 hidden lg:inline">
            {expression}
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onInsert?.(expression);
            }}
            className="px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30"
          >
            Insert
          </button>
        </div>
      </div>

      {isContainer && isExpanded && (
        <div className="flex flex-col">
          {isArray
            ? data.map((item: any, idx: number) => (
                <JsonTreeNode
                  key={idx}
                  data={item}
                  label={idx}
                  path={[...path, idx]}
                  rootPrefix={rootPrefix}
                  onInsert={onInsert}
                  depth={depth + 1}
                />
              ))
            : Object.entries(data).map(([key, val]) => (
                <JsonTreeNode
                  key={key}
                  data={val}
                  label={key}
                  path={[...path, key]}
                  rootPrefix={rootPrefix}
                  onInsert={onInsert}
                  depth={depth + 1}
                />
              ))}
        </div>
      )}
    </div>
  );
};

export const ModalInputPanel: React.FC<ModalInputPanelProps> = ({
  displayInputContext,
  register,
  globalExecutionState = {},
  currentNodeId,
  onInsertExpression,
}) => {
  const [activeTab, setActiveTab] = useState<'direct' | 'global'>('direct');
  const [isTestPayloadOpen, setIsTestPayloadOpen] = useState(false);

  const globalNodeEntries = Object.entries(globalExecutionState).filter(
    ([nodeId]) => !currentNodeId || nodeId !== currentNodeId
  );

  return (
    <div className="col-span-4 border-r border-border bg-bg p-3.5 flex flex-col min-h-0 overflow-hidden">
      <div className="flex items-center justify-between pb-2 mb-3 border-b border-surface-2 shrink-0">
        <span className="text-xs font-semibold text-slate-200">Input Data</span>
        <div className="flex rounded-lg bg-surface-1 p-0.5 border border-border">
          <button
            type="button"
            onClick={() => setActiveTab('direct')}
            className={`px-2 py-1 rounded text-[10px] font-mono font-medium transition-colors ${
              activeTab === 'direct'
                ? 'bg-surface-3 text-emerald-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            $input
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('global')}
            className={`px-2 py-1 rounded text-[10px] font-mono font-medium transition-colors flex items-center gap-1 ${
              activeTab === 'global'
                ? 'bg-surface-3 text-emerald-400 font-semibold'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <span>$node</span>
            {globalNodeEntries.length > 0 && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto mb-2 pr-1">
        {activeTab === 'direct' ? (
          displayInputContext !== undefined ? (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono text-slate-400">
                  Predecessor Output
                </span>
                <span className="text-[9px] font-mono text-emerald-400/80 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                  Drag or click row
                </span>
              </div>
              <div className="flex-1 p-2 rounded-xl bg-surface-1 border border-surface-2 overflow-y-auto shadow-inner">
                <JsonTreeNode
                  data={displayInputContext}
                  path={[]}
                  rootPrefix="$input"
                  onInsert={onInsertExpression}
                  depth={0}
                />
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-surface-1 border border-surface-2 text-[11px] text-slate-400 flex flex-col gap-1.5">
              <span className="font-medium text-slate-300">No predecessor connected</span>
              <span className="text-slate-400 text-[10px] leading-relaxed">
                Connect a source node to receive live data, or expand the test payload below to provide mock values.
              </span>
            </div>
          )
        ) : (
          <div className="flex-1 flex flex-col min-h-0 space-y-2">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-mono text-slate-400">
                Executed Nodes in Global State
              </span>
              <span className="text-[9px] font-mono text-slate-400">
                {globalNodeEntries.length} cached
              </span>
            </div>

            {globalNodeEntries.length === 0 ? (
              <div className="p-3 rounded-xl bg-surface-1 border border-surface-2 text-[11px] text-slate-400">
                No nodes executed yet in global state. Execute workflow or single steps to populate node data.
              </div>
            ) : (
              globalNodeEntries.map(([nodeId, stateItem]: [string, any]) => {
                const nodeOutput = stateItem?.output !== undefined ? stateItem.output : stateItem;
                const status = stateItem?.status;
                const isSuccess = Number(status) >= 200 && Number(status) < 300;

                return (
                  <div
                    key={nodeId}
                    className="p-2 rounded-xl bg-surface-1 border border-surface-2 flex flex-col space-y-1.5"
                  >
                    <div className="flex items-center justify-between pb-1 border-b border-surface-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="text-[11px] font-semibold text-slate-200 truncate">
                          {stateItem?.label || nodeId}
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          {nodeId}
                        </span>
                      </div>
                      {status !== undefined && (
                        <span
                          className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                            isSuccess
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                              : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                          }`}
                        >
                          {status}
                        </span>
                      )}
                    </div>

                    <div className="max-h-48 overflow-y-auto">
                      <JsonTreeNode
                        data={nodeOutput}
                        path={[]}
                        rootPrefix={`$node.${nodeId}`}
                        onInsert={onInsertExpression}
                        depth={0}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <div className="mt-auto shrink-0 pt-2 border-t border-surface-2">
        <button
          type="button"
          onClick={() => setIsTestPayloadOpen((prev) => !prev)}
          className="w-full flex items-center justify-between text-[10px] font-mono text-slate-300 py-1 hover:text-white"
        >
          <span>Test Input JSON ($input)</span>
          <svg
            className={`w-3 h-3 transform transition-transform ${isTestPayloadOpen ? 'rotate-180' : ''}`}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {isTestPayloadOpen && (
          <textarea
            rows={4}
            {...register('payload')}
            className="w-full mt-1.5 px-2.5 py-2 rounded-xl bg-bg border border-surface-2 text-slate-200 font-mono text-[11px] focus:border-accent focus:outline-none resize-none leading-relaxed"
          />
        )}
      </div>
    </div>
  );
};