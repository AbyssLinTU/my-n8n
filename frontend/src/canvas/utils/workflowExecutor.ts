import { Node } from '@xyflow/react';
import { getNodeTypeCategory } from './nodeRunner';
import {
  SingleNodeExecutionResult,
  runTriggerNode,
  runRouterNode,
  runTelegramNode,
  runPostgresNode,
  runCodeScriptNode,
  runAgentNode,
  runApiNode,
  runDefaultNode,
} from './executors';

export type { SingleNodeExecutionResult };

/**
 * Unwraps nested outputs from predecessor node results.
 */
export function unwrapPayload(out: any): any {
  if (!out || typeof out !== 'object') return out;
  if ('output' in out && out.output !== undefined) return out.output;
  if ('outputData' in out && out.outputData !== undefined) return out.outputData;
  if ('passedData' in out && out.passedData !== undefined) return out.passedData;
  return out;
}

/**
 * Prepares the input context for a node from predecessor outputs.
 */
export function prepareInputContext(rawPredOutputs: any[]): any {
  const predOutputs = rawPredOutputs.map(unwrapPayload);
  if (predOutputs.length === 1) return predOutputs[0];
  if (predOutputs.length > 1) return predOutputs;
  return undefined;
}

/**
 * Executes a single workflow node based on its type category.
 */
export async function executeSingleNode(currentNode: Node, inputContext: any): Promise<SingleNodeExecutionResult> {
  try {
    const category = getNodeTypeCategory(currentNode);

    switch (category) {
      case 'trigger':
        return await runTriggerNode();
      case 'router':
        return await runRouterNode(currentNode, inputContext);
      case 'telegram':
        return await runTelegramNode(currentNode, inputContext);
      case 'postgres':
        return await runPostgresNode(currentNode, inputContext);
      case 'code':
        return await runCodeScriptNode(currentNode, inputContext);
      case 'agent':
        return await runAgentNode(currentNode, inputContext);
      case 'http':
        return await runApiNode(currentNode, inputContext);
      default:
        return runDefaultNode(currentNode, inputContext);
    }
  } catch (err: any) {
    return {
      status: 500,
      result: { error: err.message || 'Node execution failed' },
    };
  }
}
