import { createServer, type Server } from 'node:http';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LangflowMCPServer } from '../../mcp/server';
import { LangflowMCPServerConsolidated } from '../../mcp/server-consolidated';
import { listComponentsShort } from '../../mcp/summaries';

const LIMIT = 50_000;
const FOLDER = '00000000-0000-4000-8000-0000000000bb';
const flow = (n: number) => ({
  id: `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`, name: `Flow ${n}`, description: 'd'.repeat(5_000),
  folder_id: n % 3 ? FOLDER : null, user_id: 'u', data: { nodes: Array.from({ length: 200 }, () => ({ code: 'x'.repeat(1_000) })) }
});
const FLOWS = Array.from({ length: 30 }, (_, n) => flow(n));
const COMPONENTS = Object.fromEntries(Array.from({ length: 40 }, (_, c) => [`category_${c}`,
  Object.fromEntries(Array.from({ length: 30 }, (_, n) => [`Component${c}x${n}`, { display_name: `C ${n}`, description: 'd'.repeat(200) }]))]));
const VARIABLE = '00000000-0000-4000-8000-0000000000aa';

/** The same operation in the standard and the consolidated tools. */
const SERVERS = [
  ['standard', LangflowMCPServer, {
    flows: (a: object) => ['list_flows', a], examples: (a: object) => ['get_basic_examples', a],
    starters: (a: object) => ['list_starter_projects', a], components: (a: object) => ['list_components', a],
    createVariable: (a: object) => ['create_variable', a], updateVariable: (a: object) => ['update_variable', a]
  }],
  ['consolidated', LangflowMCPServerConsolidated, {
    flows: (a: object) => ['flow', { action: 'list', ...a }], examples: (a: object) => ['flow', { action: 'get_examples', ...a }],
    starters: (a: object) => ['flow', { action: 'get_starters', ...a }],
    components: (a: object) => ['store', { action: 'list_components', ...a }],
    createVariable: (a: object) => ['variable', { action: 'create', ...a }],
    updateVariable: (a: object) => ['variable', { action: 'update', ...a }]
  }]
] as const;

describe.each(SERVERS)('%s tools', (_mode, McpServer, tool) => {
  let http: Server;
  let requests: { method: string; path: string; query: Record<string, string>; body: any }[];

  beforeEach(async () => {
    requests = [];
    http = createServer((request, response) => {
      let raw = '';
      request.on('data', chunk => { raw += chunk; });
      request.on('end', () => {
        const url = new URL(request.url!, 'http://localhost');
        const query = Object.fromEntries(url.searchParams);
        requests.push({ method: request.method!, path: url.pathname, query, body: raw ? JSON.parse(raw) : undefined });
        const answers: Record<string, unknown> = {
          // As Langflow 1.14.1: a page without a folder covers the default folder only, here an empty one.
          '/api/v1/flows/': query.get_all === 'false' ? { items: [], total: 0, page: 1, size: 5, pages: 0 } : FLOWS,
          '/api/v1/flows/basic_examples/': FLOWS, '/api/v1/starter-projects/': FLOWS, '/api/v1/all': COMPONENTS
        };
        response.setHeader('Content-Type', 'application/json');
        response.end(JSON.stringify(answers[url.pathname] ?? { id: VARIABLE }));
      });
    });
    await new Promise<void>(resolve => http.listen(0, '127.0.0.1', resolve));
    vi.stubEnv('LANGFLOW_BASE_URL', `http://127.0.0.1:${(http.address() as { port: number }).port}`);
    vi.stubEnv('LANGFLOW_API_KEY', 'fixture-only');
  });

  afterEach(async () => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    await new Promise(resolve => http.close(resolve));
  });

  const call = async ([name, args]: readonly [string, object] | any) => {
    const server = new McpServer() as any;
    const result = await server.server._requestHandlers.get('tools/call')({ method: 'tools/call', params: { name, arguments: args } }, {});
    return { text: result.content[0].text as string, json: JSON.parse(result.content[0].text), isError: result.isError };
  };

  it('lists flows without their content and asks Langflow for headers only', async () => {
    const { text, json } = await call(tool.flows({}));
    expect(requests[0].query).toEqual({ header_flows: 'true' });
    expect(text.length).toBeLessThan(LIMIT);
    expect(json).toHaveLength(30);
    expect(json[0]).toMatchObject({ id: FLOWS[0].id, name: 'Flow 0' });
    expect(json[0].data).toBeUndefined();
  });

  it('pages over the flows of every folder', async () => {
    const { text, json } = await call(tool.flows({ page: 6, size: 5 }));
    expect(json).toMatchObject({ total: 30, page: 6, size: 5, pages: 6 });
    expect(json.items.map((item: any) => item.name)).toEqual(['Flow 25', 'Flow 26', 'Flow 27', 'Flow 28', 'Flow 29']);
    expect(text).not.toContain('nodes');
  });

  it('keeps only the flows of the given folder, in one list or in pages', async () => {
    expect((await call(tool.flows({ folder_id: FOLDER.toUpperCase() }))).json).toHaveLength(20);
    const { json } = await call(tool.flows({ folder_id: FOLDER, page: 2, size: 15 }));
    expect(json).toMatchObject({ total: 20, pages: 2 });
    expect(json.items).toHaveLength(5);
  });

  it('returns the content on request', async () => {
    const { json } = await call(tool.flows({ full: true }));
    expect(requests[0].query).toEqual({});
    expect(json).toEqual(FLOWS);
  });

  it.each(['examples', 'starters'] as const)('keeps %s short and returns one in full by name', async kind => {
    const short = await call(tool[kind]({}));
    expect(short.text.length).toBeLessThan(LIMIT);
    expect(short.json).toHaveLength(30);
    expect((await call(tool[kind]({ name: 'Flow 7', full: true }))).json).toEqual([FLOWS[7]]);
  });

  it('groups component names by category', async () => {
    const { text, json } = await call(tool.components({}));
    expect(text.length).toBeLessThan(LIMIT);
    expect(json.count).toBe(1_200);
    expect(json.components.category_3).toContain('Component3x29');
    expect((await call(tool.components({ full: true }))).json[0]).toHaveProperty('display_name', 'C 0');
  });

  it('sends what Langflow requires to create and update a variable', async () => {
    await call(tool.createVariable({ name: 'V1', value: 'x' }));
    await call(tool.createVariable({ name: 'V1', value: 'x', default_fields: ['api_key'] }));
    await call(tool.updateVariable({ variable_id: VARIABLE, name: 'V2', value: 'y' }));
    expect(requests.map(r => r.body)).toEqual([
      { name: 'V1', value: 'x', default_fields: [] },
      { name: 'V1', value: 'x', default_fields: ['api_key'] },
      { id: VARIABLE, name: 'V2', value: 'y' }
    ]);
  });

  it('keeps the value of a variable out of the log when the call fails', async () => {
    await new Promise(resolve => http.close(resolve));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    await call(tool.createVariable({ name: 'V1', value: 'fixture-secret' }));
    await call(tool.updateVariable({ variable_id: VARIABLE, value: 'fixture-secret' }));
    const logged = log.mock.calls.flat().map(String).join('\n');
    expect(logged).toContain('REDACTED');
    expect(logged).not.toContain('fixture-secret');
  });

  it('answers an error without a stack trace and keeps the stack in the log', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    await new Promise(resolve => http.close(resolve));
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { text, json, isError } = await call(tool.flows({}));
    expect(isError).toBe(true);
    expect(json.stack).toBeUndefined();
    expect(text).not.toMatch(/server(-consolidated)?\.(ts|js):\d+/);
    expect(log.mock.calls.flat().map(String).join('\n')).toMatch(/server(-consolidated)?\.(ts|js):\d+/);
  });
});

it('groups a category named like an inherited object property', () => {
  const short = listComponentsShort([{ name: 'A', type: 'constructor' }] as any);
  expect(JSON.parse(JSON.stringify(short))).toEqual({ count: 1, components: { constructor: ['A'] } });
});
