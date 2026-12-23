import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import MockAdapter from 'axios-mock-adapter';
import { LangflowClient } from '../../services/langflow-client';
import { LangflowMCPServer } from '../../mcp/server';
import { LangflowMCPServerConsolidated } from '../../mcp/server-consolidated';

const policy = {
  expected_revision: 4,
  approved_provider_ids: ['openai'],
  blocked_component_keys: [],
  blocked_template_keys: [],
  blocked_model_keys: [],
  approved_integration_provider_ids: ['google'],
  blocked_integration_action_keys: [],
};

describe('Langflow 1.14 policy bundle', () => {
  let client: LangflowClient;
  let mock: MockAdapter;
  const putUrl = () => (client as any).client.getUri(mock.history.put[0]);

  beforeEach(() => {
    vi.stubEnv('LANGFLOW_BASE_URL', 'http://localhost:7860');
    vi.stubEnv('LANGFLOW_API_KEY', 'contract-fixture-only');
    client = new LangflowClient({ baseUrl: 'http://localhost:7860', apiKey: 'contract-fixture-only' });
    mock = new MockAdapter((client as any).client);
    mock.onPut().reply(200, { revision: 5 });
  });

  afterEach(() => {
    mock.restore();
    vi.unstubAllEnvs();
  });

  describe.each(['standard', 'consolidated'] as const)('%s', mode => {
    const replace = (args: Record<string, unknown>) => {
      const instance = mode === 'standard' ? new LangflowMCPServer() : new LangflowMCPServerConsolidated();
      (instance as any).client = client;
      return (instance as any).server._requestHandlers.get('tools/call')({
        method: 'tools/call', params: mode === 'standard'
          ? { name: 'replace_policy_bundle', arguments: args }
          : { name: 'governance', arguments: { action: 'replace_policy_bundle', ...args } },
      }, {});
    };

    it.each([[['schedule', 'inbound_webhook', 'slack.message']], [[]], [null]])('sends approved_trigger_kinds %j unchanged', async kinds => {
      expect((await replace({ ...policy, approved_trigger_kinds: kinds })).isError).not.toBe(true);
      expect(putUrl()).toBe('http://localhost:7860/api/v1/policy-bundle');
      expect(JSON.parse(mock.history.put[0].data)).toEqual({ ...policy, approved_trigger_kinds: kinds });
    });

    it('leaves an omitted approved_trigger_kinds out, so Langflow keeps the current value', async () => {
      expect((await replace(policy)).isError).not.toBe(true);
      expect(JSON.parse(mock.history.put[0].data)).toEqual(policy);
    });

    it('refuses a malformed trigger kind before writing', async () => {
      expect((await replace({ ...policy, approved_trigger_kinds: ['bad kind'] })).isError).toBe(true);
      expect(mock.history.put).toHaveLength(0);
    });
  });

  it('guards the v2 policy endpoint, where an omitted integration list would allow every integration', async () => {
    const path = '/api/v2/policy-bundle';
    mock.onPut().reply(200, '{}');
    const { approved_integration_provider_ids: _, ...incomplete } = policy;
    await expect(client.requestApi({ method: 'PUT', path, body: incomplete })).rejects.toThrow('explicit');
    expect(mock.history.put).toHaveLength(0);
    await client.requestApi({ method: 'PUT', path, body: { ...policy, approved_integration_provider_ids: null } });
    expect(mock.history.put).toHaveLength(1);
    expect(putUrl()).toBe('http://localhost:7860/api/v2/policy-bundle');
    await expect(client.requestApi({ method: 'PUT', path: '/api/v1/policy-bundle', body: { ...policy, approved_integration_provider_ids: null } }))
      .rejects.toThrow('explicit');
  });
});
