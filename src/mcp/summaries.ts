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

/** The query for a listing tool. Langflow ignores page and size unless get_all is false. */
export function flowsQuery({ full, ...query }: ListFlowsParams & { full?: boolean }): ListFlowsParams {
  const paged = query.page !== undefined || query.size !== undefined;
  return { ...(paged ? { get_all: false } : {}), ...query, ...(full ? {} : { header_flows: true }) };
}

/** Flows, examples or starter projects without their content; a page keeps its total and page numbers. */
export function listFlowsShort(result: unknown): unknown {
  if (Array.isArray(result)) return result.map(shortFlow);
  const page = result as Listed | null;
  return page && Array.isArray(page.items) ? { ...page, items: page.items.map(shortFlow) } : result;
}

/** Component names grouped by category. */
export function listComponentsShort(components: ComponentInfo[]): { count: number; components: Record<string, string[]> } {
  const groups: Record<string, string[]> = {};
  for (const { name, type } of components) (groups[type] ??= []).push(name);
  return { count: components.length, components: groups };
}

export const byName = <T extends { name?: string }>(items: T[], name?: string): T[] =>
  name === undefined ? items : items.filter(item => item.name === name);
