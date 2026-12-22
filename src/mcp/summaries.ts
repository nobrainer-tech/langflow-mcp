import type { LangflowClient } from '../services/langflow-client';
import type { ComponentInfo, ListFlowsParams } from '../types';

/**
 * Short forms of the listings that would otherwise fill an agent's context: a fresh Langflow answers
 * list_flows with 6.7 MB. `full: true` on the same tool returns the unchanged answer.
 */
const FLOW_KEYS = ['id', 'name', 'description', 'folder_id', 'endpoint_name', 'is_component', 'updated_at'] as const;
const MAX_DESCRIPTION = 200;

type Listed = { [key: string]: any };

function shortFlow(flow: Listed): Listed {
  const short: Listed = {};
  for (const key of FLOW_KEYS) {
    const value = flow[key];
    if (value === undefined || value === null || value === '' || value === false) continue;
    short[key] = key === 'description' && value.length > MAX_DESCRIPTION ? `${value.slice(0, MAX_DESCRIPTION)}...` : value;
  }
  return short;
}

/** Flows, examples or starter projects without their content. */
export const listFlowsShort = (flows: Listed[]): Listed[] => flows.map(shortFlow);

type FlowListing = ListFlowsParams & { full?: boolean };

/**
 * Langflow cannot be asked for a correct page: with get_all it ignores folder_id, and without it and
 * without a folder it pages the default folder only. So the tool reads the headers and does both itself.
 */
export async function listFlows(client: Pick<LangflowClient, 'listFlows'>, listing: FlowListing): Promise<unknown> {
  const { full, page, size, folder_id, get_all, ...query } = listing;
  const all: Listed[] = await client.listFlows(full ? query : { ...query, header_flows: true });
  if (!Array.isArray(all)) return all;
  const folder = folder_id?.toLowerCase();
  const flows = folder === undefined ? all : all.filter(flow => flow.folder_id?.toLowerCase() === folder);
  const shown = (part: Listed[]) => (full ? part : listFlowsShort(part));
  const paged = get_all === false || (get_all === undefined && (page !== undefined || size !== undefined));
  if (!paged) return shown(flows);
  const [at, per] = [page ?? 1, size ?? 50];
  return { items: shown(flows.slice((at - 1) * per, at * per)), total: flows.length, page: at, size: per, pages: Math.ceil(flows.length / per) };
}

/** Component names grouped by category. */
export function listComponentsShort(components: ComponentInfo[]): { count: number; components: Record<string, string[]> } {
  const groups: Record<string, string[]> = Object.create(null);
  for (const { name, type } of components) (groups[type] ??= []).push(name);
  return { count: components.length, components: groups };
}

export const byName = <T extends { name?: string }>(items: T[], name?: string): T[] =>
  name === undefined ? items : items.filter(item => item.name === name);
