import { SingleNodeExecutionResult } from './types';

export async function runTriggerNode(): Promise<SingleNodeExecutionResult> {
  return {
    status: 200,
    result: {
      event: 'trigger_fired',
      timestamp: new Date().toISOString(),
      data: {
        id: 1,
        user: 'Alex Dev',
        action: 'webhook_event',
        payload: { message: 'Workflow triggered with input data' },
      },
    },
  };
}
