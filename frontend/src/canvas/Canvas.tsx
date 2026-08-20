'use client';
import React, { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
    ReactFlow,
    Controls,
    Background,
    MiniMap,
    Position,
    Handle,
    BackgroundVariant,
    MarkerType,
    Node,
    Edge,
    OnConnect,
    useNodesState,
    useEdgesState,
    addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// --- VECTOR SVG ICONS (NO EMOJIS) ---

const WebhookIcon = () => (
    <svg className="w-6 h-6 text-[#10b981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
);

const OpenAIIcon = () => (
    <svg className="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83" />
    </svg>
);

const TelegramIcon = () => (
    <svg className="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="22" y1="2" x2="11" y2="13" />
        <polygon points="22 2 15 22 11 13 2 9 22 2" />
    </svg>
);

const PostgresIcon = () => (
    <svg className="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="5" rx="9" ry="3" />
        <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
    </svg>
);

const CodeIcon = () => (
    <svg className="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
    </svg>
);

const ClockIcon = () => (
    <svg className="w-6 h-6 text-[#10b981]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
    </svg>
);

const LogicIcon = () => (
    <svg className="w-6 h-6 text-emerald-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 3v12" />
        <path d="M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
        <path d="M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
        <path d="M18 6H9a3 3 0 0 0-3 3v6" />
    </svg>
);

const iconMap: Record<string, React.ReactNode> = {
    webhook: <WebhookIcon />,
    openai: <OpenAIIcon />,
    telegram: <TelegramIcon />,
    postgres: <PostgresIcon />,
    code: <CodeIcon />,
    clock: <ClockIcon />,
    logic: <LogicIcon />,
};

// --- MINIMALIST SQUARE NODE (N8N STYLE) ---
const SquareNode = ({ data, selected }: any) => {
    const isTrigger = data.isTrigger;

    return (
        <div
            className={`w-[90px] h-[90px] rounded-2xl bg-[#17201a] border transition-all duration-150 flex flex-col items-center justify-center gap-1.5 p-2 shadow-lg relative ${selected
                    ? 'border-[#10b981] ring-2 ring-[#10b981]/40'
                    : 'border-[#27382e] hover:border-[#384e40]'
                }`}
        >
            {/* Target handle (if not trigger) */}
            {!isTrigger && (
                <Handle
                    type="target"
                    position={Position.Left}
                    className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
                />
            )}

            {/* SVG Icon */}
            <div className="w-9 h-9 rounded-xl bg-[#111814] border border-[#233229] flex items-center justify-center shrink-0">
                {iconMap[data.iconType] || <CodeIcon />}
            </div>

            {/* Node Label */}
            <span className="text-[11px] font-medium text-slate-200 text-center truncate max-w-full px-1">
                {data.label}
            </span>

            {/* Source handle */}
            <Handle
                type="source"
                position={Position.Right}
                className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
            />
        </div>
    );
};

// --- SPECIAL WIDE NODE (AI AGENT EXCEPTION) ---
const AgentNode = ({ data, selected }: any) => {
    return (
        <div
            className={`w-[230px] rounded-xl p-3.5 bg-[#17201a] border transition-all duration-150 shadow-lg ${selected
                    ? 'border-[#10b981] ring-2 ring-[#10b981]/40'
                    : 'border-[#27382e] hover:border-[#384e40]'
                }`}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
            />

            <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#111814] border border-[#233229] flex items-center justify-center shrink-0">
                    <OpenAIIcon />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="text-[10px] font-mono tracking-wider text-[#10b981] uppercase font-semibold">
                        AI AGENT
                    </div>
                    <h3 className="text-xs font-semibold text-slate-100 truncate">{data.label}</h3>
                </div>
            </div>

            <Handle
                type="source"
                position={Position.Right}
                className="!w-2.5 !h-2.5 !bg-[#10b981] !border-2 !border-[#111613]"
            />
        </div>
    );
};

// Initial Nodes Setup
const initialNodes: Node[] = [
    {
        id: 'n-webhook',
        type: 'squareNode',
        position: { x: 80, y: 180 },
        data: {
            label: 'Webhook',
            iconType: 'webhook',
            isTrigger: true,
        },
    },
    {
        id: 'n-agent',
        type: 'agentNode',
        position: { x: 260, y: 172 },
        data: {
            label: 'GPT-4o Agent',
        },
    },
    {
        id: 'n-if',
        type: 'squareNode',
        position: { x: 570, y: 180 },
        data: {
            label: 'Router',
            iconType: 'logic',
        },
    },
    {
        id: 'n-telegram',
        type: 'squareNode',
        position: { x: 750, y: 110 },
        data: {
            label: 'Telegram',
            iconType: 'telegram',
        },
    },
    {
        id: 'n-postgres',
        type: 'squareNode',
        position: { x: 750, y: 250 },
        data: {
            label: 'PostgreSQL',
            iconType: 'postgres',
        },
    },
];

// Initial Edges
const initialEdges: Edge[] = [
    {
        id: 'e1',
        source: 'n-webhook',
        target: 'n-agent',
        style: { stroke: '#2e3e34', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
    },
    {
        id: 'e2',
        source: 'n-agent',
        target: 'n-if',
        style: { stroke: '#2e3e34', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
    },
    {
        id: 'e3',
        source: 'n-if',
        target: 'n-telegram',
        style: { stroke: '#10b981', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
    },
    {
        id: 'e4',
        source: 'n-if',
        target: 'n-postgres',
        style: { stroke: '#2e3e34', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
    },
];

// Node Library Presets
const nodePresets = [
    {
        label: 'Cron Schedule',
        type: 'squareNode',
        iconType: 'clock',
        isTrigger: true,
    },
    {
        label: 'Code Script',
        type: 'squareNode',
        iconType: 'code',
    },
    {
        label: 'AI Agent',
        type: 'agentNode',
        iconType: 'openai',
    },
    {
        label: 'Telegram Bot',
        type: 'squareNode',
        iconType: 'telegram',
    },
    {
        label: 'PostgreSQL',
        type: 'squareNode',
        iconType: 'postgres',
    },
];

export default function Canvas() {
    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [isExecuting, setIsExecuting] = useState(false);

    const nodeTypes = useMemo(
        () => ({
            squareNode: SquareNode,
            agentNode: AgentNode,
        }),
        []
    );

    const onConnect: OnConnect = useCallback(
        (params) =>
            setEdges((eds) =>
                addEdge(
                    {
                        ...params,
                        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
                    },
                    eds
                )
            ),
        [setEdges]
    );

    const handleAddNode = (preset: typeof nodePresets[0]) => {
        const id = `node-${Date.now()}`;
        const newNode: Node = {
            id,
            type: preset.type,
            position: {
                x: 350 + (nodes.length % 3) * 50,
                y: 180 + (nodes.length % 3) * 50,
            },
            data: {
                label: preset.label,
                iconType: preset.iconType,
                isTrigger: preset.isTrigger,
            },
        };
        setNodes((nds) => [...nds, newNode]);
        setIsLibraryOpen(false);
    };

    const handleTestWorkflow = () => {
        setIsExecuting(true);
        setEdges((eds) =>
            eds.map((e) => ({
                ...e,
                animated: true,
                style: { stroke: '#10b981', strokeWidth: 2.5 },
            }))
        );

        setTimeout(() => {
            setIsExecuting(false);
            setEdges((eds) =>
                eds.map((e) => ({
                    ...e,
                    animated: false,
                    style: { stroke: '#2e3e34', strokeWidth: 2 },
                }))
            );
        }, 2000);
    };

    return (
        <div className="relative w-screen h-screen bg-[#111613] overflow-hidden select-none font-sans text-slate-200">
            {/* MINIMALIST HEADER BAR */}
            <header className="absolute top-0 left-0 right-0 z-20 h-13 bg-[#151d18] border-b border-[#233128] px-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded bg-[#10b981]/15 text-[#10b981] flex items-center justify-center font-bold text-xs">
                        n8n
                    </div>
                    <span className="text-sm font-semibold text-slate-100">My Workflow</span>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsLibraryOpen(!isLibraryOpen)}
                        className="px-3 py-1.5 rounded-md bg-[#1c2821] hover:bg-[#24332a] border border-[#27382e] text-xs font-medium text-slate-200 flex items-center gap-1.5 transition-colors"
                    >
                        <span className="text-[#10b981] font-bold">＋</span> Add node
                    </button>

                    <button
                        onClick={handleTestWorkflow}
                        disabled={isExecuting}
                        className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${isExecuting
                                ? 'bg-emerald-700 text-white cursor-wait'
                                : 'bg-[#10b981] hover:bg-[#059669] text-black'
                            }`}
                    >
                        <span>{isExecuting ? 'Test workflow...' : 'Test workflow'}</span>
                    </button>

                    <div className="h-4 w-px bg-[#233128] mx-1" />

                    <Link
                        href="/login"
                        className="px-3 py-1.5 rounded-md bg-[#1c2821] hover:bg-[#24332a] border border-[#27382e] hover:border-[#10b981]/50 text-xs font-medium text-slate-200 transition-colors"
                    >
                        Sign In
                    </Link>

                    <Link
                        href="/register"
                        className="px-3 py-1.5 rounded-md bg-[#24332a] hover:bg-[#2e4035] border border-[#10b981]/40 text-xs font-semibold text-[#10b981] transition-colors"
                    >
                        Sign Up
                    </Link>
                </div>
            </header>

            {/* NODE ADD DRAWER */}
            {isLibraryOpen && (
                <div className="absolute top-14 right-4 z-30 w-64 rounded-lg bg-[#151d18] border border-[#27382e] p-3 shadow-xl">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#233128]">
                        <span className="text-xs font-semibold text-slate-200">Add Node</span>
                        <button
                            onClick={() => setIsLibraryOpen(false)}
                            className="text-slate-400 hover:text-white text-xs"
                        >
                            ✕
                        </button>
                    </div>

                    <div className="space-y-1.5">
                        {nodePresets.map((item, idx) => (
                            <div
                                key={idx}
                                onClick={() => handleAddNode(item)}
                                className="p-2 rounded-md bg-[#1a241f] border border-[#24332a] hover:border-[#10b981]/50 hover:bg-[#202d27] cursor-pointer transition-all flex items-center gap-2.5"
                            >
                                <div className="w-6 h-6 rounded bg-[#111613] flex items-center justify-center">
                                    {iconMap[item.iconType] || <CodeIcon />}
                                </div>
                                <span className="text-xs font-medium text-slate-100">{item.label}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* REACT FLOW CANVAS */}
            <div className="w-full h-full pt-13">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    nodeTypes={nodeTypes}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    fitView
                    colorMode="dark"
                >
                    <Background
                        variant={BackgroundVariant.Dots}
                        gap={24}
                        size={1.2}
                        color="rgba(16, 185, 129, 0.12)"
                    />
                    <Controls position="bottom-left" showInteractive={false} />
                    <MiniMap position="bottom-right" zoomable pannable />
                </ReactFlow>
            </div>
        </div>
    );
}