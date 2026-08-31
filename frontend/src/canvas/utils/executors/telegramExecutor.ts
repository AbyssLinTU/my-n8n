import { Node } from '@xyflow/react';
import { evaluateTemplate } from '../nodeRunner';
import { SingleNodeExecutionResult } from './types';

export async function runTelegramNode(currentNode: Node, inputContext: any): Promise<SingleNodeExecutionResult> {
  const rawChatId = (currentNode.data?.url as string) || '@my_channel';
  const rawMessage =
    (currentNode.data?.prompt as string) ||
    (currentNode.data?.payload as string) ||
    'Notification from my-n8n';
  const token = (currentNode.data?.apiKey as string) || '';

  const chatId = inputContext ? evaluateTemplate(rawChatId, inputContext) : rawChatId;
  const text = inputContext ? evaluateTemplate(rawMessage, inputContext) : rawMessage;

  if (token && token.includes(':')) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text }),
      });
      const json = await res.json();
      return { status: res.status, result: json };
    } catch (err: any) {
      return { status: 500, result: { error: err.message || 'Telegram send message failed' } };
    }
  }

  return {
    status: 200,
    result: {
      ok: true,
      status: 'sent_mock',
      details: {
        chatId,
        text,
        tokenUsed: token ? '●●●●' + token.slice(-4) : 'Mock Token',
        timestamp: new Date().toISOString(),
      },
    },
  };
}
