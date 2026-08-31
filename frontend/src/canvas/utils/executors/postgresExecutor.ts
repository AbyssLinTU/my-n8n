import { Node } from '@xyflow/react';
import { evaluateTemplate } from '../nodeRunner';
import { SingleNodeExecutionResult } from './types';

export async function runPostgresNode(currentNode: Node, inputContext: any): Promise<SingleNodeExecutionResult> {
  const rawQuery = (currentNode.data?.code as string) || 'SELECT * FROM users;';
  const query = inputContext ? evaluateTemplate(rawQuery, inputContext) : rawQuery;

  return {
    status: 200,
    result: {
      database: 'PostgreSQL',
      executedQuery: query,
      rowCount: 2,
      rows: [
        { id: 1, name: 'Alice', email: 'alice@example.com' },
        { id: 2, name: 'Bob', email: 'bob@example.com' },
      ],
      timestamp: new Date().toISOString(),
    },
  };
}
