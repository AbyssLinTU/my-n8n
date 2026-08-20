'use client';
import React, { useState, useCallback, useMemo } from 'react';
import Link from 'next/link';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  BackgroundVariant,
  MarkerType,
  Node,
  OnConnect,
  useNodesState,
  useEdgesState,
  addEdge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { SquareNode, AgentNode, iconMap } from './nodes';
import { initialNodes, initialEdges, nodePresets } from './initialData';
import { CodeIcon } from '../components/icons';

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
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all flex items-center gap-1.5 ${
              isExecuting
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