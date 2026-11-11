import { executeNodeStep } from '../../canvas/utils/nodeRunner';
import { runNodeStepApi } from '../../api/executions.api';

jest.mock('../../api/executions.api', () => ({
  runNodeStepApi: jest.fn(() => Promise.reject(new Error('backend unavailable'))),
}));

const base = {
  category: 'http' as const,
  url: undefined,
  apiKey: undefined,
  prompt: undefined,
  code: undefined,
  payload: undefined,
  method: undefined,
  parsedInput: undefined,
  globalNodes: {},
};

const run = (overrides: Record<string, unknown>) =>
  executeNodeStep({ ...base, ...overrides } as any);

beforeEach(() => {
  localStorage.clear();
  (runNodeStepApi as jest.Mock).mockClear();
});

describe('node: trigger', () => {
  it('emits trigger_fired event with timestamp', async () => {
    const res = await run({ category: 'trigger' });
    expect(res.status).toBe(200);
    expect(res.testResult).toMatchObject({ event: 'trigger_fired' });
  });
});

describe('node: router', () => {
  it('routes TRUE when field equals target', async () => {
    const res = await run({ category: 'router', url: 'id', method: 'equals', apiKey: '1', parsedInput: { id: 1 } });
    expect(res.testResult).toMatchObject({ routedOutput: 'Branch TRUE' });
  });

  it('routes FALSE when field differs', async () => {
    const res = await run({ category: 'router', url: 'id', method: 'equals', apiKey: '1', parsedInput: { id: 2 } });
    expect(res.testResult).toMatchObject({ routedOutput: 'Branch FALSE' });
  });
});

describe('node: transform', () => {
  it('picks only listed fields from object input', async () => {
    const res = await run({ category: 'transform', url: 'id,user', parsedInput: { id: 1, user: 'a', secret: 'x' } });
    expect(res.testResult).toMatchObject({ output: { id: 1, user: 'a' } });
  });
});

describe('node: crypto', () => {
  it('SHA256 of "abc" matches the known digest', async () => {
    const res = await run({ category: 'crypto', method: 'SHA256', prompt: 'abc', parsedInput: {} });
    expect(res.testResult).toMatchObject({
      output: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    });
  });

  it('hashes the input when template is {{$input}} (default preset)', async () => {
    const res = await run({ category: 'crypto', method: 'SHA256', prompt: '{{$input}}', parsedInput: { id: 1 } });
    expect((res.testResult as any).output).not.toBe('e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  });

  it('SHA256 result depends on input, not a constant', async () => {
    const a = await run({ category: 'crypto', method: 'SHA256', prompt: 'one', parsedInput: {} });
    const b = await run({ category: 'crypto', method: 'SHA256', prompt: 'two', parsedInput: {} });
    expect((a.testResult as any).output).not.toBe((b.testResult as any).output);
  });

  it('BASE64_ENCODE encodes input', async () => {
    const res = await run({ category: 'crypto', method: 'BASE64_ENCODE', prompt: 'hello', parsedInput: {} });
    expect(res.testResult).toMatchObject({ output: 'aGVsbG8=' });
  });

  it('BASE64_DECODE decodes input', async () => {
    const res = await run({ category: 'crypto', method: 'BASE64_DECODE', prompt: 'aGVsbG8=', parsedInput: {} });
    expect(res.testResult).toMatchObject({ output: 'hello' });
  });

  it('UUID returns a v4-shaped id', async () => {
    const res = await run({ category: 'crypto', method: 'UUID', prompt: 'x', parsedInput: {} });
    expect((res.testResult as any).output).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });
});

describe('node: delay', () => {
  it('waits the configured duration and passes data through', async () => {
    const res = await run({ category: 'delay', url: '50', parsedInput: { id: 1 } });
    expect(res.testResult).toMatchObject({ durationMs: 50, output: { id: 1 } });
  });
});

describe('node: merge', () => {
  it('combines an array of objects into one object', async () => {
    const res = await run({ category: 'merge', parsedInput: [{ a: 1 }, { b: 2 }] });
    expect(res.testResult).toMatchObject({ output: { a: 1, b: 2 } });
  });
});

describe('node: slack', () => {
  it('reports sent without network when webhook is empty', async () => {
    const res = await run({ category: 'slack', url: '', prompt: 'hi', parsedInput: {} });
    expect(res.status).toBe(200);
    expect(res.testResult).toMatchObject({ ok: true });
  });
});

describe('node: email', () => {
  it('fills recipient, subject and body from config', async () => {
    const res = await run({ category: 'email', url: 'a@b.c', prompt: 'Subj', payload: 'Body', parsedInput: {} });
    expect(res.testResult).toMatchObject({ to: 'a@b.c', subject: 'Subj', body: 'Body' });
  });
});

describe('node: telegram', () => {
  it('returns a mock send result without a bot token', async () => {
    const res = await run({ category: 'telegram', url: '@chan', prompt: 'hello', parsedInput: {} });
    expect(res.testResult).toMatchObject({ ok: true, status: 'sent_mock' });
  });
});

describe('node: agent', () => {
  it('returns a response that includes the configured prompt', async () => {
    const res = await run({ category: 'agent', prompt: 'You are a helpful AI assistant.', parsedInput: { id: 1 } });
    expect(res.status).toBe(200);
    expect(JSON.stringify(res.testResult)).toContain('You are a helpful AI assistant.');
  });
});

describe('node: code', () => {
  it('runs user script against $input', async () => {
    const res = await run({
      category: 'code',
      code: 'return $input.map(x => x * 2);',
      parsedInput: [1, 2],
    });
    expect(res.testResult).toMatchObject({ output: [2, 4] });
  });
});

describe('node: http', () => {
  it('calls the URL with the configured method and returns the JSON body', async () => {
    const fetchMock = jest.fn().mockResolvedValue({
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ id: 1 }),
    });
    const original = global.fetch;
    global.fetch = fetchMock as any;
    try {
      const res = await run({ category: 'http', url: 'https://example.com/x', method: 'GET' });
      expect(fetchMock).toHaveBeenCalledWith('https://example.com/x', expect.objectContaining({ method: 'GET' }));
      expect(res.testResult).toEqual({ id: 1 });
    } finally {
      global.fetch = original;
    }
  });
});

describe('node: postgres', () => {
  it('sends operation, table, column and value to the backend', async () => {
    (runNodeStepApi as jest.Mock).mockResolvedValueOnce({
      data: { status: 200, result: { operation: 'select_by_column', rowCount: 0, rows: [] } },
    });

    const res = await run({
      category: 'postgres',
      method: 'select_by_column',
      url: 'postgresql://u:p@localhost:5433/mydb',
      table: 'users',
      column: 'id',
      value: '7',
      parsedInput: {},
    });

    expect(runNodeStepApi).toHaveBeenCalledWith(
      expect.objectContaining({ category: 'postgres', method: 'select_by_column', table: 'users', column: 'id', value: '7' })
    );
    expect(res.status).toBe(200);
  });
});
