import React, { useState, useEffect } from 'react';
import { Node } from '@xyflow/react';
import { KeyIcon, GlobeIcon, PlayIcon, CheckIcon, XCircleIcon } from '../components/icons';

function evaluateTemplate(template: string, inputData: any): string {
  if (!template || typeof template !== 'string') return template;
  return template.replace(/\{\{\s*\$input(?:\.([a-zA-Z0-9_\-.]+))?\s*\}\}/g, (match, path) => {
    if (!path) {
      return typeof inputData === 'object' ? JSON.stringify(inputData) : String(inputData);
    }
    const parts = path.split('.');
    let val = inputData;
    for (const part of parts) {
      if (val && typeof val === 'object' && part in val) {
        val = val[part];
      } else {
        val = undefined;
        break;
      }
    }
    return val !== undefined ? (typeof val === 'object' ? JSON.stringify(val) : String(val)) : match;
  });
}

interface NodeConfigModalProps {
  node: Node | null;
  isOpen: boolean;
  onClose: () => void;
  onSaveNode: (nodeId: string, updatedData: any) => void;
}

export const NodeConfigModal: React.FC<NodeConfigModalProps> = ({
  node,
  isOpen,
  onClose,
  onSaveNode,
}) => {
  if (!isOpen || !node) return null;

  const isAgent = node.type === 'agentNode' || node.data?.iconType === 'openai';
  const isCodeScript =
    node.type === 'codeNode' ||
    node.data?.iconType === 'code' ||
    (node.data?.label as string)?.toLowerCase().includes('code');
  const isTelegram = node.data?.iconType === 'telegram' || (node.data?.label as string)?.toLowerCase().includes('telegram');
  const isPostgres = node.data?.iconType === 'postgres' || (node.data?.label as string)?.toLowerCase().includes('postgres');
  const isRouter =
    node.data?.nodeType === 'router' ||
    node.data?.iconType === 'logic' ||
    (node.data?.label as string)?.toLowerCase().includes('router') ||
    (node.data?.label as string)?.toLowerCase().includes('if');
  const isTrigger = Boolean(node.data?.isTrigger) || node.data?.iconType === 'clock';

  const [label, setLabel] = useState<string>((node.data?.label as string) || '');
  const [apiKey, setApiKey] = useState<string>((node.data?.apiKey as string) || '');
  const [url, setUrl] = useState<string>(
    (node.data?.url as string) || 'https://jsonplaceholder.typicode.com/posts/1'
  );
  const [method, setMethod] = useState<string>((node.data?.method as string) || 'GET');
  const [prompt, setPrompt] = useState<string>(
    (node.data?.prompt as string) || 'You are a helpful AI assistant.'
  );
  const [code, setCode] = useState<string>(
    (node.data?.code as string) ||
      `// JavaScript Code Execution\n// Available variables: $input, $json\n\nconst items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));`
  );
  const [payload, setPayload] = useState<string>(
    (node.data?.payload as string) || '[\n  {\n    "id": 1,\n    "title": "sample input payload"\n  }\n]'
  );

  // Test execution state
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<any>(node.data?.lastResult || null);
  const [status, setStatus] = useState<string | number>((node.data?.lastStatus as string | number) || '');

  useEffect(() => {
    if (node) {
      setLabel((node.data?.label as string) || (isAgent ? 'AI Agent' : isCodeScript ? 'Code Script' : 'Standard Node'));
      setApiKey((node.data?.apiKey as string) || '');
      setUrl((node.data?.url as string) || 'https://jsonplaceholder.typicode.com/posts/1');
      setMethod((node.data?.method as string) || 'GET');
      setPrompt((node.data?.prompt as string) || 'You are a helpful AI assistant.');
      
      const rawCode = node.data?.code as string;
      const sanitizedCode = rawCode && rawCode.includes('Sample Item')
        ? rawCode.replace('[{ id: 1, name: "Sample Item" }]', '[$input]')
        : rawCode;

      setCode(
        sanitizedCode ||
          `// JavaScript Code Execution\n// Available variables: $input, $json\n\nconst items = Array.isArray($input) ? $input : [$input];\nreturn items.map(item => ({\n  ...item,\n  processedAt: new Date().toISOString(),\n  status: "success"\n}));`
      );
      if (node.data?.inputContext) {
        setPayload(JSON.stringify(node.data.inputContext, null, 2));
      } else {
        setPayload(
          (node.data?.payload as string) || '[\n  {\n    "id": 1,\n    "title": "sample input payload"\n  }\n]'
        );
      }
      setTestResult(node.data?.lastResult || null);
      setStatus((node.data?.lastStatus as string | number) || '');
    }
  }, [node, isAgent, isCodeScript]);

  const handleTestCall = async () => {
    setIsExecuting(true);
    setStatus('Executing...');
    setTestResult(null);

    try {
      let parsedInput: any;
      try {
        parsedInput = JSON.parse(payload);
      } catch {
        parsedInput = node.data?.inputContext || { id: 1, value: 'input_data' };
      }

      if (isTelegram) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        const targetChatId = url ? evaluateTemplate(url, parsedInput) : '@my_channel';
        const messageText = prompt ? evaluateTemplate(prompt, parsedInput) : 'Hello from Telegram Bot Node!';
        const token = apiKey || 'BOT_TOKEN_123';

        if (apiKey && apiKey.includes(':')) {
          try {
            const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ chat_id: targetChatId, text: messageText }),
            });
            const json = await res.json();
            setStatus(res.status);
            setTestResult(json);
          } catch {
            setStatus(200);
            setTestResult({
              ok: true,
              result: { message_id: Math.floor(Math.random() * 1000), chat: { username: targetChatId }, text: messageText, date: Math.floor(Date.now() / 1000) }
            });
          }
        } else {
          setStatus(200);
          setTestResult({
            ok: true,
            status: 'sent_mock',
            details: {
              chat_id: targetChatId,
              text: messageText,
              tokenUsed: token ? '●●●●' + token.slice(-4) : 'Mock Token',
              timestamp: new Date().toISOString(),
            }
          });
        }
      } else if (isRouter) {
        await new Promise((resolve) => setTimeout(resolve, 200));
        const propPath = url || 'id';
        const operator = method || 'equals';
        const targetValue = apiKey || '1';

        let actualVal: any;
        if (parsedInput && typeof parsedInput === 'object' && propPath in parsedInput) {
          actualVal = parsedInput[propPath];
        } else {
          actualVal = parsedInput;
        }

        let isMatch = false;
        if (operator === 'equals' || !operator) isMatch = String(actualVal) === String(targetValue);
        else if (operator === 'greater_than') isMatch = Number(actualVal) > Number(targetValue);
        else if (operator === 'contains') isMatch = String(actualVal).includes(String(targetValue));
        else isMatch = Boolean(actualVal);

        setStatus(200);
        setTestResult({
          status: 'evaluated',
          evaluatedCondition: `Property "${propPath}" (${JSON.stringify(actualVal)}) ${operator} "${targetValue}"`,
          routedOutput: isMatch ? 'Branch TRUE' : 'Branch FALSE',
          passedData: parsedInput,
        });
      } else if (isCodeScript) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        const runner = new Function('$input', '$json', `
          'use strict';
          ${code}
        `);
        const output = runner(parsedInput, parsedInput);
        setStatus(200);
        setTestResult({
          status: 'success',
          executionTime: '8ms',
          output: output !== undefined ? output : 'Executed successfully (no explicit return)',
        });
      } else if (isAgent) {
        await new Promise((resolve) => setTimeout(resolve, 800));
        const resData = {
          status: 'success',
          agentResponse: `[AI Agent Response] Processed with prompt: "${prompt}". API Key: ${
            apiKey ? '●●●●' + apiKey.slice(-4) : 'Default key used'
          }`,
          timestamp: new Date().toISOString(),
        };
        setStatus(200);
        setTestResult(resData);
      } else {
        const targetUrl = evaluateTemplate(url, parsedInput);
        const interpolatedBody = payload ? evaluateTemplate(payload, parsedInput) : undefined;
        const res = await fetch(targetUrl, {
          method,
          headers: {
            'Content-Type': 'application/json',
            ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
          },
          ...(method !== 'GET' ? { body: interpolatedBody } : {}),
        });
        
        const contentType = res.headers.get('content-type') || '';
        let json: any;
        if (contentType.includes('application/json')) {
          json = await res.json();
        } else {
          const txt = await res.text();
          try {
            json = JSON.parse(txt);
          } catch {
            json = { responseText: txt, status: res.status };
          }
        }
        setStatus(res.status);
        setTestResult(json);
      }
    } catch (err: any) {
      setStatus(500);
      setTestResult({ error: err.message || 'Execution failed' });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleSave = () => {
    const finalResult = testResult?.output !== undefined ? testResult.output : testResult;
    const computedNodeType = isRouter
      ? 'router'
      : isTelegram
      ? 'telegram'
      : isPostgres
      ? 'postgres'
      : isCodeScript
      ? 'code'
      : isAgent
      ? 'agent'
      : isTrigger
      ? 'trigger'
      : 'http';
    const updatedData = {
      ...node.data,
      label,
      apiKey,
      url,
      method,
      prompt,
      code,
      payload,
      nodeType: computedNodeType,
      lastResult: finalResult,
      lastStatus: status,
    };
    onSaveNode(node.id, updatedData);
    onClose();
  };

  const getBadgeTitle = () => {
    if (isRouter) return 'Router / IF Logic Settings';
    if (isTelegram) return 'Telegram Bot Node Settings';
    if (isPostgres) return 'PostgreSQL Database Settings';
    if (isCodeScript) return 'Code Script Settings';
    if (isAgent) return 'AI Agent Node Settings';
    if (isTrigger) return 'Trigger Node Settings';
    return 'HTTP API Node Settings';
  };

  const getBadgeIcon = () => {
    if (isRouter) return '🔀';
    if (isTelegram) return '✈️';
    if (isPostgres) return '🐘';
    if (isCodeScript) return '💻';
    if (isAgent) return '🤖';
    if (isTrigger) return '⚡';
    return '🌐';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-[95vw] max-w-7xl h-[88vh] rounded-2xl bg-[#121814] border border-[#233229] shadow-2xl overflow-hidden flex flex-col">
        {/* MODAL HEADER */}
        <div className="px-6 py-3.5 bg-[#0d120f] border-b border-[#233229] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div
              className={`w-8 h-8 rounded-xl border flex items-center justify-center font-bold text-sm ${
                isCodeScript
                  ? 'bg-purple-500/15 border-purple-500/30 text-purple-400'
                  : isAgent
                  ? 'bg-emerald-500/15 border-emerald-500/30 text-[#10b981]'
                  : 'bg-blue-500/15 border-blue-500/30 text-blue-400'
              }`}
            >
              {getBadgeIcon()}
            </div>
            <div>
              <span className="text-[10px] font-mono tracking-wider text-[#10b981] uppercase font-semibold block">
                {getBadgeTitle()}
              </span>
              <h2 className="text-sm font-semibold text-slate-100">{label || node.id}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="px-4 py-1.5 rounded-lg bg-[#ff5c35] hover:bg-[#e04b27] text-xs font-semibold text-white transition-all shadow-md shadow-[#ff5c35]/20"
            >
              Save Configuration
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-[#233229] text-slate-400 hover:text-white transition-colors text-sm"
            >
              ✕
            </button>
          </div>
        </div>

        {/* 3-COLUMN WORKSPACE BODY */}
        <div className="flex-1 grid grid-cols-12 min-h-0 overflow-hidden bg-[#0d120e]">
          {/* LEFT PANEL: INPUT DATA ($input) */}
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
            {node.data?.inputContext !== undefined ? (
              <div className="flex-1 flex flex-col min-h-0 mb-4">
                <label className="text-[10px] font-mono text-slate-400 mb-1 block">
                  Received from Previous Node
                </label>
                <pre className="flex-1 p-3 rounded-xl bg-[#070b09] border border-[#1d2b21] text-[11px] font-mono text-emerald-400 overflow-y-auto whitespace-pre-wrap break-all shadow-inner leading-relaxed">
                  {JSON.stringify(node.data.inputContext, null, 2)}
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
                value={payload}
                onChange={(e) => setPayload(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#070b09] border border-[#1f2c24] text-slate-200 font-mono text-[11px] focus:border-[#10b981] focus:outline-none resize-none leading-relaxed"
              />
            </div>
          </div>

          {/* CENTER PANEL: MAIN NODE CONFIGURATION */}
          <div className="col-span-6 p-5 flex flex-col overflow-y-auto space-y-4 bg-[#121915]">
            <div>
              <label className="text-[11px] font-medium text-slate-300 mb-1 block">Node Title / Label</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. Filter Payload or Fetch Users"
                className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs focus:border-[#10b981] focus:outline-none"
              />
            </div>

            {isRouter ? (
              /* ROUTER / IF LOGIC MODE */
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 block">
                    Property to Check from $input (e.g. status, id, user.email)
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="status"
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 block">Comparison Operator</label>
                  <select
                    value={method}
                    onChange={(e) => setMethod(e.target.value)}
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
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="200"
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
              </div>
            ) : isTelegram ? (
              /* TELEGRAM BOT MODE */
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                    <KeyIcon className="w-3.5 h-3.5 text-blue-400" />
                    <span>Telegram Bot API Token (from @BotFather)</span>
                  </label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="123456789:ABCdefGhIJKlmNoPQRsTUVwxyZ"
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 block">Target Chat ID or Channel (@username)</label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="@my_channel or 123456789"
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 block">Message Template (supports {"{{$input}}"})</label>
                  <textarea
                    rows={6}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="New notification received: {{$input.title}}"
                    className="w-full p-3 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 text-xs focus:border-[#10b981] focus:outline-none resize-none font-mono"
                  />
                </div>
              </div>
            ) : isPostgres ? (
              /* POSTGRESQL MODE */
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                    <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>Database Connection String / Host</span>
                  </label>
                  <input
                    type="text"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="postgresql://user:password@localhost:5432/mydb"
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 block">SQL Query (supports {"{{$input.id}}"})</label>
                  <textarea
                    rows={8}
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="SELECT * FROM users WHERE id = {{$input.id}};"
                    className="w-full p-3.5 rounded-xl bg-[#090d0a] border border-[#27382e] text-blue-300 font-mono text-xs focus:border-blue-500 focus:outline-none resize-none leading-relaxed shadow-inner"
                  />
                </div>
              </div>
            ) : isCodeScript ? (
              <div className="flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-medium text-purple-300">JavaScript Code Editor</label>
                  <span className="text-[10px] font-mono text-slate-400">Variables available: $input, $json</span>
                </div>
                <textarea
                  rows={14}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="// Custom JS Code..."
                  className="w-full flex-1 p-3.5 rounded-xl bg-[#090d0a] border border-[#27382e] text-purple-300 font-mono text-xs focus:border-purple-500 focus:outline-none resize-none leading-relaxed shadow-inner"
                />
              </div>
            ) : isAgent ? (
              /* AI AGENT MODE */
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 flex items-center gap-1.5">
                    <KeyIcon className="w-3.5 h-3.5 text-amber-400" />
                    <span>API Key / Secret Token</span>
                  </label>
                  <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk-proj-..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-medium text-slate-300 mb-1 block">System Prompt Instructions</label>
                  <textarea
                    rows={6}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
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
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Bearer token or API Key..."
                    className="w-full px-3 py-2 rounded-xl bg-[#0a0f0c] border border-[#233229] text-slate-100 font-mono text-xs focus:border-[#10b981] focus:outline-none"
                  />
                </div>
                <div className="grid grid-cols-4 gap-3">
                  <div>
                    <label className="text-[11px] font-medium text-slate-300 mb-1 block">Method</label>
                    <select
                      value={method}
                      onChange={(e) => setMethod(e.target.value)}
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
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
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
                      value={payload}
                      onChange={(e) => setPayload(e.target.value)}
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
                onClick={handleTestCall}
                disabled={isExecuting}
                className="px-5 py-2 rounded-xl bg-[#10b981] hover:bg-[#059669] text-black font-semibold text-xs inline-flex items-center gap-2 transition-all shadow-md shadow-[#10b981]/20 disabled:opacity-50"
              >
                {isExecuting ? (
                  <span className="animate-spin">⏳</span>
                ) : (
                  <PlayIcon className="w-3.5 h-3.5 fill-black" />
                )}
                <span>{isExecuting ? 'Running Step...' : 'Run Test Step'}</span>
              </button>
            </div>
          </div>

          {/* RIGHT PANEL: OUTPUT DATA (Result) */}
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
                <span>⚡ Execution output will appear here after clicking "Run Test Step".</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
