import { z } from 'zod';
import { triggerKindsSchema } from './validation';

// Shared validators
const uuidSchema = (name: string) => z.string().uuid(`Invalid ${name} format`);
const paginationSchema = {
  page: z.number().int().positive().optional(),
  size: z.number().int().positive().max(100).optional()
};

// Flow tool schema
export const FlowToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('list'),
    ...paginationSchema,
    folder_id: uuidSchema('folder ID').optional(),
    full: z.boolean().optional()
  }),
  z.object({
    action: z.literal('get'),
    flow_id: uuidSchema('flow ID')
  }),
  z.object({
    action: z.literal('create'),
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    folder_id: uuidSchema('folder ID').optional()
  }),
  z.object({
    action: z.literal('update'),
    flow_id: uuidSchema('flow ID'),
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    folder_id: uuidSchema('folder ID').optional()
  }),
  z.object({
    action: z.literal('delete'),
    flow_id: uuidSchema('flow ID')
  }),
  z.object({
    action: z.literal('delete_many'),
    flow_ids: z.array(uuidSchema('flow ID')).min(1)
  }),
  z.object({
    action: z.literal('batch_create'),
    flows: z.array(z.object({
      name: z.string().min(1).max(255),
      description: z.string().optional(),
      data: z.record(z.string(), z.unknown()).optional()
    })).min(1)
  }),
  z.object({
    action: z.literal('download'),
    flow_ids: z.array(uuidSchema('flow ID')).min(1)
  }),
  z.object({
    action: z.literal('upload'),
    file: z.object({
      name: z.string().min(1),
      content: z.string().min(1)
    })
  }),
  z.object({
    action: z.literal('get_public'),
    flow_id: uuidSchema('flow ID')
  }),
  z.object({ action: z.literal('get_examples'), name: z.string().min(1).optional(), full: z.boolean().optional() }),
  z.object({ action: z.literal('get_starters'), name: z.string().min(1).optional(), full: z.boolean().optional() }),
  z.object({
    action: z.literal('replace'),
    flow_id: uuidSchema('flow ID'),
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    folder_id: uuidSchema('folder ID').optional()
  }),
  z.object({
    action: z.literal('expand'),
    body: z.record(z.string(), z.unknown())
  }),
  z.object({
    action: z.literal('note_translations'),
    flow_id: uuidSchema('flow ID')
  })
]);

// Flow version tool schema
export const FlowVersionToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('list'),
    flow_id: uuidSchema('flow ID'),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional(),
    deployment_provider_id: z.string().optional()
  }),
  z.object({
    action: z.literal('create'),
    flow_id: uuidSchema('flow ID'),
    body: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    action: z.literal('get'),
    flow_id: uuidSchema('flow ID'),
    version_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('delete'),
    flow_id: uuidSchema('flow ID'),
    version_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('activate'),
    flow_id: uuidSchema('flow ID'),
    version_id: z.string().min(1),
    save_draft: z.boolean().optional()
  }),
  z.object({
    action: z.literal('get_events'),
    flow_id: uuidSchema('flow ID'),
    since: z.number().int().optional()
  }),
  z.object({
    action: z.literal('create_event'),
    flow_id: uuidSchema('flow ID'),
    type: z.enum([
      'component_added',
      'component_removed',
      'component_configured',
      'connection_added',
      'connection_removed',
      'flow_updated',
      'flow_settled'
    ]),
    summary: z.string().optional()
  })
]);

// Flow execution tool schema
export const FlowExecutionToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('run'),
    flow_id_or_name: z.string().min(1),
    input_value: z.string().optional(),
    output_component: z.string().optional(),
    output_type: z.string().optional(),
    input_type: z.string().optional(),
    session_id: z.string().optional(),
    tweaks: z.record(z.string(), z.unknown()).optional(),
    context: z.record(z.string(), z.unknown()).optional(),
    stream: z.boolean().optional().default(false)
  }),
  z.object({
    action: z.literal('run_advanced'),
    flow_id_or_name: z.string().min(1),
    inputs: z.array(z.object({
      components: z.array(z.string()).nullable().optional(),
      input_value: z.string().nullable().optional(),
      session: z.string().nullable().optional(),
      type: z.enum(['chat', 'text', 'any']).nullable().optional(),
      client_request_time: z.number().int().nullable().optional()
    }).strict()).nullable().optional(),
    outputs: z.array(z.string()).nullable().optional(),
    tweaks: z.record(z.string(), z.unknown()).nullable().optional(),
    session_id: z.string().nullable().optional(),
    user_id: uuidSchema('user ID').optional(),
    stream: z.boolean().optional().default(false)
  }),
  z.object({
    action: z.literal('run_session'),
    flow_id_or_name: z.string().min(1),
    session_id: z.string().min(1),
    input_value: z.string().optional(),
    input_type: z.string().optional(),
    output_type: z.string().optional(),
    output_component: z.string().optional(),
    tweaks: z.record(z.string(), z.unknown()).optional(),
    context: z.record(z.string(), z.unknown()).optional(),
    stream: z.boolean().optional().default(false)
  }),
  z.object({
    action: z.literal('webhook'),
    flow_id_or_name: z.string().min(1),
    input_value: z.string().optional(),
    tweaks: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    action: z.literal('process'),
    flow_id: uuidSchema('flow ID'),
    inputs: z.record(z.string(), z.unknown()).optional(),
    tweaks: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    action: z.literal('predict'),
    flow_id: uuidSchema('flow ID'),
    inputs: z.record(z.string(), z.unknown()).optional(),
    tweaks: z.record(z.string(), z.unknown()).optional()
  })
]);

// Build tool schema
export const BuildToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('start'),
    flow_id: uuidSchema('flow ID'),
    flow_name: z.string().optional(),
    inputs: z.record(z.string(), z.unknown()).optional(),
    data: z.record(z.string(), z.unknown()).optional(),
    files: z.array(z.string()).optional(),
    stop_component_id: z.string().optional(),
    start_component_id: z.string().optional(),
    log_builds: z.boolean().optional().default(true),
    event_delivery: z.enum(['polling', 'streaming', 'direct']).optional().default('polling')
  }),
  z.object({
    action: z.literal('status'),
    job_id: z.string().min(1),
    event_delivery: z.enum(['polling', 'streaming', 'direct']).optional().default('streaming')
  }),
  z.object({
    action: z.literal('cancel'),
    job_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('vertices'),
    flow_id: uuidSchema('flow ID'),
    data: z.record(z.string(), z.unknown()).optional(),
    stop_component_id: z.string().optional(),
    start_component_id: z.string().optional()
  }),
  z.object({
    action: z.literal('stream_vertex'),
    flow_id: uuidSchema('flow ID'),
    vertex_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('task_status'),
    task_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('public_start'),
    flow_id: uuidSchema('flow ID'),
    inputs: z.object({
      components: z.array(z.string()).nullable().optional(),
      input_value: z.string().nullable().optional(),
      session: z.string().nullable().optional(),
      type: z.enum(['chat', 'text', 'any']).nullable().optional(),
      client_request_time: z.number().int().nullable().optional()
    }).nullable().optional(),
    files: z.array(z.string()).nullable().optional(),
    stop_component_id: z.string().nullable().optional(),
    start_component_id: z.string().nullable().optional(),
    log_builds: z.boolean().nullable().optional().default(true),
    flow_name: z.string().nullable().optional(),
    event_delivery: z.enum(['polling', 'streaming', 'direct']).optional().default('polling')
  }),
  z.object({
    action: z.literal('public_events'),
    job_id: z.string().min(1),
    event_delivery: z.enum(['polling', 'streaming', 'direct']).optional().default('streaming')
  }),
  z.object({
    action: z.literal('public_cancel'),
    job_id: z.string().min(1)
  })
]);

// Folder tool schema
export const FolderToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list'), ...paginationSchema }),
  z.object({ action: z.literal('get'), folder_id: uuidSchema('folder ID') }),
  z.object({
    action: z.literal('create'),
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    parent_id: uuidSchema('parent folder ID').optional()
  }),
  z.object({
    action: z.literal('update'),
    folder_id: uuidSchema('folder ID'),
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    parent_id: uuidSchema('parent folder ID').optional()
  }),
  z.object({ action: z.literal('delete'), folder_id: uuidSchema('folder ID') }),
  z.object({ action: z.literal('download'), folder_id: uuidSchema('folder ID') }),
  z.object({
    action: z.literal('upload'),
    file_content: z.string().min(1),
    file_name: z.string().min(1)
  })
]);

// Project tool schema
export const ProjectToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list'), ...paginationSchema }),
  z.object({ action: z.literal('get'), project_id: uuidSchema('project ID') }),
  z.object({
    action: z.literal('create'),
    name: z.string().min(1).max(255),
    description: z.string().optional()
  }),
  z.object({
    action: z.literal('update'),
    project_id: uuidSchema('project ID'),
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional()
  }),
  z.object({
    action: z.literal('upsert'),
    project_id: uuidSchema('project ID'),
    name: z.string().min(1).max(255),
    description: z.string().nullable().optional(),
    auth_settings: z.record(z.string(), z.unknown()).nullable().optional(),
    components_list: z.array(uuidSchema('component ID')).nullable().optional(),
    flows_list: z.array(uuidSchema('flow ID')).nullable().optional()
  }),
  z.object({ action: z.literal('delete'), project_id: uuidSchema('project ID') }),
  z.object({ action: z.literal('download'), project_id: uuidSchema('project ID') }),
  z.object({
    action: z.literal('upload'),
    file: z.object({ name: z.string().min(1), content: z.string().min(1) })
  })
]);

// Variable tool schema
export const VariableToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }),
  z.object({
    action: z.literal('create'),
    name: z.string().min(1).max(255),
    value: z.string().min(1),
    type: z.string().optional(),
    default_fields: z.array(z.string()).optional()
  }),
  z.object({
    action: z.literal('update'),
    variable_id: uuidSchema('variable ID'),
    name: z.string().min(1).max(255).optional(),
    value: z.string().min(1).optional(),
    type: z.string().optional()
  }),
  z.object({ action: z.literal('delete'), variable_id: uuidSchema('variable ID') }),
  z.object({
    action: z.literal('detect'),
    flow_version_ids: z.array(z.string().min(1)).min(1)
  })
]);

// Knowledge base tool schema
export const KnowledgeBaseToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }),
  z.object({ action: z.literal('get'), kb_name: z.string().min(1) }),
  z.object({ action: z.literal('delete'), kb_name: z.string().min(1) }),
  z.object({
    action: z.literal('bulk_delete'),
    kb_names: z.array(z.string().min(1)).min(1)
  }),
  z.object({
    action: z.literal('upload'),
    kb_name: z.string().min(1),
    file_content: z.string().min(1),
    file_name: z.string().min(1)
  }),
  z.object({
    action: z.literal('create'),
    name: z.string().min(1),
    embedding_provider: z.string().min(1),
    embedding_model: z.string().min(1),
    column_config: z.array(z.record(z.string(), z.unknown())).optional()
  }),
  z.object({ action: z.literal('list_detailed') }),
  z.object({
    action: z.literal('list_chunks'),
    kb_name: z.string().min(1),
    page: z.number().int().positive().optional(),
    limit: z.number().int().positive().optional(),
    search: z.string().optional()
  }),
  z.object({
    action: z.literal('ingest'),
    kb_name: z.string().min(1),
    file_content: z.string().min(1),
    file_name: z.string().min(1),
    params: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    action: z.literal('preview_chunks'),
    file_content: z.string().min(1),
    file_name: z.string().min(1),
    params: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({ action: z.literal('cancel_ingest'), kb_name: z.string().min(1) }),
  z.object({
    action: z.literal('test_connection'),
    backend_type: z.string().min(1),
    backend_config: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({ action: z.literal('list_connectors') }),
  z.object({
    action: z.literal('ingest_folder'),
    kb_name: z.string().min(1),
    path: z.string().min(1),
    recursive: z.boolean().optional(),
    extensions: z.array(z.string()).optional(),
    max_file_size_bytes: z.number().int().positive().optional(),
    source_name: z.string().optional(),
    chunk_size: z.number().int().positive().optional(),
    chunk_overlap: z.number().int().nonnegative().optional(),
    separator: z.string().optional(),
    metadata: z.record(z.string(), z.unknown()).optional(),
    per_file_metadata: z.record(z.string(), z.record(z.string(), z.unknown())).optional()
  }),
  z.object({
    action: z.literal('ingest_connector'),
    kb_name: z.string().min(1),
    source_type: z.string().min(1),
    source_config: z.record(z.string(), z.unknown()).optional(),
    source_name: z.string().optional(),
    chunk_size: z.number().int().positive().optional(),
    chunk_overlap: z.number().int().nonnegative().optional(),
    separator: z.string().optional()
  }),
  z.object({ action: z.literal('metadata_keys'), kb_name: z.string().min(1) }),
  z.object({
    action: z.literal('list_runs'),
    kb_name: z.string().min(1),
    page: z.number().int().positive().optional(),
    limit: z.number().int().positive().optional()
  }),
  z.object({
    action: z.literal('get_run'),
    kb_name: z.string().min(1),
    run_id: z.string().min(1)
  })
]);

// File tool schema
export const FileToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list'), flow_id: uuidSchema('flow ID') }),
  z.object({
    action: z.literal('upload'),
    flow_id: uuidSchema('flow ID'),
    file_content: z.string().min(1),
    file_name: z.string().min(1)
  }),
  z.object({
    action: z.literal('download'),
    flow_id: uuidSchema('flow ID'),
    file_name: z.string().min(1)
  }),
  z.object({
    action: z.literal('delete'),
    flow_id: uuidSchema('flow ID'),
    file_name: z.string().min(1)
  }),
  z.object({
    action: z.literal('get_image'),
    flow_id: uuidSchema('flow ID'),
    file_name: z.string().min(1)
  })
]);

// File V2 tool schema (user-scoped /api/v2/files)
export const FileV2ToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list') }),
  z.object({
    action: z.literal('upload'),
    file_content: z.string().min(1),
    file_name: z.string().min(1),
    append: z.boolean().optional(),
    ephemeral: z.boolean().optional()
  }),
  z.object({
    action: z.literal('get'),
    file_id: z.string().min(1),
    return_content: z.boolean().optional()
  }),
  z.object({
    action: z.literal('rename'),
    file_id: z.string().min(1),
    name: z.string().min(1)
  }),
  z.object({ action: z.literal('delete'), file_id: z.string().min(1) }),
  z.object({ action: z.literal('delete_all') }),
  z.object({
    action: z.literal('batch_download'),
    file_ids: z.array(z.string().min(1)).min(1)
  }),
  z.object({
    action: z.literal('batch_delete'),
    file_ids: z.array(z.string().min(1)).min(1)
  })
]);

// Monitor tool schema
export const MonitorToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('get_builds'), flow_id: uuidSchema('flow ID') }),
  z.object({ action: z.literal('delete_builds'), flow_id: uuidSchema('flow ID') }),
  z.object({
    action: z.literal('get_messages'),
    flow_id: uuidSchema('flow ID').optional(),
    session_id: z.string().optional(),
    sender: z.string().optional(),
    sender_name: z.string().optional(),
    order_by: z.string().optional(),
    limit: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().optional(),
    order: z.enum(['ASC', 'DESC']).optional()
  }),
  z.object({ action: z.literal('get_message'), message_id: uuidSchema('message ID') }),
  z.object({
    action: z.literal('delete_messages'),
    message_ids: z.array(z.string().min(1)).min(1)
  }),
  z.object({
    action: z.literal('get_sessions'),
    flow_id: uuidSchema('flow ID').optional(),
    limit: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({
    action: z.literal('get_session_messages'),
    session_id: z.string().min(1),
    limit: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().optional(),
    order: z.enum(['ASC', 'DESC']).optional()
  }),
  z.object({
    action: z.literal('migrate_session'),
    session_id: z.string().min(1),
    new_session_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('get_transactions'),
    flow_id: uuidSchema('flow ID'),
    ...paginationSchema
  }),
  z.object({
    action: z.literal('update_message'),
    message_id: uuidSchema('message ID'),
    text: z.string().optional(),
    sender: z.string().optional(),
    sender_name: z.string().optional(),
    session_id: z.string().optional(),
    files: z.array(z.string()).optional(),
    properties: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    action: z.literal('delete_session_messages'),
    session_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('delete_sessions'),
    session_ids: z.array(z.string().min(1)).min(1)
  }),
  z.object({
    action: z.literal('get_shared'),
    source_flow_id: z.string().min(1),
    session_id: z.string().optional(),
    order_by: z.string().optional(),
    limit: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().optional(),
    order: z.enum(['ASC', 'DESC']).optional()
  }),
  z.object({
    action: z.literal('get_shared_sessions'),
    source_flow_id: z.string().min(1),
    limit: z.number().int().nonnegative().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({
    action: z.literal('update_shared'),
    message_id: uuidSchema('message ID'),
    source_flow_id: z.string().min(1),
    text: z.string().optional(),
    sender: z.string().optional(),
    sender_name: z.string().optional(),
    session_id: z.string().optional(),
    files: z.array(z.string()).optional(),
    properties: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({
    action: z.literal('migrate_shared_session'),
    session_id: z.string().min(1),
    new_session_id: z.string().min(1),
    source_flow_id: z.string().min(1)
  }),
  z.object({
    action: z.literal('delete_shared_session'),
    session_id: z.string().min(1),
    source_flow_id: z.string().min(1)
  }),
  z.object({ action: z.literal('job_queue') })
]);

// User tool schema
export const UserToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list'), ...paginationSchema }),
  z.object({ action: z.literal('get_current') }),
  z.object({
    action: z.literal('update'),
    user_id: uuidSchema('user ID'),
    username: z.string().optional(),
    password: z.string().min(1, 'Password cannot be empty').optional(),
    profile_image: z.string().optional(),
    is_active: z.boolean().optional(),
    is_superuser: z.boolean().optional()
  }),
  z.object({
    action: z.literal('reset_password'),
    user_id: uuidSchema('user ID'),
    new_password: z.string().min(8)
  }),
  z.object({
    action: z.literal('create'),
    username: z.string().min(1),
    password: z.string().min(1),
    optins: z.record(z.string(), z.unknown()).optional()
  })
]);

// Auth tool schema
export const AuthToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('login'),
    username: z.string().min(1),
    password: z.string().min(1)
  }),
  z.object({ action: z.literal('auto_login') }),
  z.object({ action: z.literal('logout') }),
  z.object({ action: z.literal('refresh') }),
  z.object({ action: z.literal('list_keys') }),
  z.object({ action: z.literal('create_key'), name: z.string().min(1) }),
  z.object({ action: z.literal('delete_key'), api_key_id: uuidSchema('API key ID') }),
  z.object({ action: z.literal('save_store_key'), api_key: z.string().min(1) })
]);

// Store tool schema
export const StoreToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list_components'), full: z.boolean().optional() }),
  z.object({
    action: z.literal('create_custom'),
    name: z.string().min(1),
    code: z.string().min(1)
  }),
  z.object({ action: z.literal('check') }),
  z.object({ action: z.literal('check_key'), api_key: z.string().min(1) }),
  z.object({
    action: z.literal('list_store'),
    search: z.string().optional(),
    tags: z.array(z.string()).optional(),
    ...paginationSchema
  }),
  z.object({ action: z.literal('get_store'), component_id: z.string().min(1) }),
  z.object({ action: z.literal('list_tags') }),
  z.object({ action: z.literal('get_likes') }),
  z.object({
    action: z.literal('create_store'),
    name: z.string().min(1),
    description: z.string().nullable().optional(),
    data: z.record(z.string(), z.unknown()),
    tags: z.array(z.string()).nullable().optional(),
    is_component: z.boolean().nullable().optional(),
    parent: z.string().optional(),
    last_tested_version: z.string().optional(),
    private: z.boolean().optional()
  }),
  z.object({ action: z.literal('like'), component_id: z.string().min(1) }),
  z.object({
    action: z.literal('update_custom'),
    code: z.string().min(1),
    field: z.string().min(1),
    template: z.record(z.string(), z.unknown()),
    field_value: z.unknown().optional(),
    frontend_node: z.record(z.string(), z.unknown()).optional(),
    tool_mode: z.boolean().optional()
  })
]);

// Registration tool schema
export const RegistrationToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('get') }),
  z.object({ action: z.literal('register'), email: z.string().email() })
]);

// Validation tool schema
export const ValidationToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('code'), code: z.string().min(1) }),
  z.object({ action: z.literal('prompt'), prompt: z.string().min(1) })
]);

// System tool schema
export const SystemToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('health') }),
  z.object({ action: z.literal('version') }),
  z.object({ action: z.literal('logs'), stream: z.boolean().optional() }),
  z.object({ action: z.literal('list_pictures') }),
  z.object({
    action: z.literal('get_picture'),
    folder_name: z.string().min(1),
    file_name: z.string().min(1)
  }),
  z.object({ action: z.literal('list_voices') }),
  z.object({ action: z.literal('session') }),
  z.object({
    action: z.literal('webhook_events'),
    flow_id_or_name: z.string().min(1),
    user_id: z.string().optional()
  }),
  z.object({ action: z.literal('health_check') }),
  z.object({ action: z.literal('healthz') })
]);

// Model tool schema
export const ModelToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('list'),
    provider: z.string().optional(),
    model_name: z.string().optional(),
    model_type: z.string().optional(),
    include_unsupported: z.boolean().optional(),
    include_deprecated: z.boolean().optional(),
    tool_calling: z.boolean().optional(),
    reasoning: z.boolean().optional(),
    search: z.string().optional(),
    purpose: z.enum(['use', 'configure']).optional()
  }),
  z.object({ action: z.literal('providers'), purpose: z.enum(['use', 'configure']).optional() }),
  z.object({ action: z.literal('provider_descriptors'), purpose: z.enum(['use', 'configure']).optional() }),
  z.object({
    action: z.literal('enabled_providers'),
    providers: z.array(z.string()).optional(),
    purpose: z.enum(['use', 'configure']).optional()
  }),
  z.object({
    action: z.literal('enabled_models'),
    model_names: z.array(z.string()).optional(),
    purpose: z.enum(['use', 'configure']).optional()
  }),
  z.object({
    action: z.literal('set_enabled'),
    models: z.array(z.object({
      provider: z.string().min(1),
      model_id: z.string().min(1),
      enabled: z.boolean()
    })).min(1)
  }),
  z.object({ action: z.literal('get_default'), model_type: z.string().min(1) }),
  z.object({
    action: z.literal('set_default'),
    provider: z.string().min(1),
    model_name: z.string().min(1),
    model_type: z.string().min(1)
  }),
  z.object({ action: z.literal('delete_default'), model_type: z.string().min(1) }),
  z.object({ action: z.literal('provider_mapping'), purpose: z.enum(['use', 'configure']).optional() }),
  z.object({
    action: z.literal('validate_provider'),
    provider: z.string().min(1),
    variables: z.record(z.string(), z.unknown())
  }),
  z.object({ action: z.literal('options_language'), purpose: z.enum(['use', 'configure']).optional() }),
  z.object({ action: z.literal('options_embedding'), purpose: z.enum(['use', 'configure']).optional() })
]);

// Agentic tool schema
const assistantRequestShape = {
  flow_id: z.string().min(1),
  input_value: z.string().nullable().optional(),
  iterations_limit: z.number().int().min(1).max(200).nullable().optional(),
  max_retries: z.number().int().min(1).max(5).nullable().optional(),
  session_id: z.string().nullable().optional(),
  component_id: z.string().nullable().optional(),
  field_name: z.string().nullable().optional(),
  model_name: z.string().nullable().optional(),
  provider: z.string().nullable().optional(),
  history_limit: z.number().int().min(0).max(100).nullable().optional()
};

export const AgenticToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('assist'), ...assistantRequestShape }),
  z.object({ action: z.literal('assist_stream'), ...assistantRequestShape }),
  z.object({
    action: z.literal('assist_run'),
    instruction: z.string().min(1),
    flow_id: z.string().min(1).nullable().optional(),
    provider: z.string().min(1).nullable().optional(),
    model_name: z.string().min(1).nullable().optional(),
    session_id: z.string().nullable().optional()
  }),
  z.object({ action: z.literal('check_config') }),
  z.object({
    action: z.literal('execute'),
    flow_name: z.string().min(1),
    ...assistantRequestShape
  }),
  z.object({
    action: z.literal('get_file'),
    path: z.string().min(1).max(1024),
    download: z.boolean().optional()
  }),
  z.object({
    action: z.literal('reset_session'),
    session_id: z.string().max(128).optional()
  })
]);

// Workflow tool schema
export const WorkflowToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('run'),
    flow_id: z.string().min(1),
    input_value: z.string().optional(),
    mode: z.enum(['sync', 'stream', 'background']).optional(),
    stream_protocol: z.string().optional(),
    expose_graph_state: z.boolean().nullable().optional(),
    data: z.record(z.string(), z.unknown()).nullable().optional(),
    files: z.array(z.string()).nullable().optional(),
    globals: z.record(z.string().min(1).max(256), z.string().max(65536)).optional(),
    idempotency_key: z.string().max(255).nullable().optional(),
    output_ids: z.array(z.string()).nullable().optional(),
    session_id: z.string().nullable().optional(),
    start_component_id: z.string().nullable().optional(),
    stop_component_id: z.string().nullable().optional(),
    tweaks: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({ action: z.literal('get_result'), job_id: z.string().optional() }),
  z.object({ action: z.literal('stop'), job_id: z.string().min(1) }),
  // Langflow 1.11.x: HITL & public execution
  z.object({ action: z.literal('pending'), flow_id: z.string().min(1) }),
  z.object({ action: z.literal('events'), job_id: z.string().min(1) }),
  z.object({
    action: z.literal('resume'),
    job_id: z.string().min(1),
    request_id: z.string().min(1),
    decision: z.record(z.string(), z.unknown()).nullable().optional()
  }),
  z.object({
    action: z.literal('run_public'),
    flow_id: z.string().min(1),
    input_value: z.string().max(65536).optional(),
    mode: z.literal('stream').optional(),
    stream_protocol: z.string().optional(),
    files: z.array(z.string()).nullable().optional(),
    session_id: z.string().max(256).nullable().optional(),
    start_component_id: z.string().nullable().optional(),
    stop_component_id: z.string().nullable().optional()
  })
]);

// A2A (Agent-to-Agent) protocol tool schema (Langflow 1.11.x)
export const A2aToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list_agents') }),
  z.object({ action: z.literal('agent_card'), flow_id: z.string().min(1) }),
  z.object({
    action: z.literal('jsonrpc'),
    flow_id: z.string().min(1),
    jsonrpc: z.string().optional(),
    method: z.string().min(1),
    params: z.union([z.record(z.string(), z.unknown()), z.array(z.unknown())]).optional(),
    id: z.union([z.string(), z.number()]).optional()
  })
]);

// Langflow 1.12.x governance tool schema
const governanceProviderId = z.string().regex(/^[a-z0-9][a-z0-9._-]*$/).max(255);
const governanceIntegrationProviderId = z.string().trim().regex(/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/).max(120);
const governanceIntegrationActionKeys = z.array(
  z.string().trim().max(255).regex(/^integrations\.[a-z0-9_-]+(?:\.[a-z0-9_-]+)+$/i)
).max(1000);
const governancePolicyKey = z.string().trim().min(1).max(255);
const governancePolicyKeys = z.array(governancePolicyKey).max(1000);
const governancePolicyReason = z.string().max(1024).nullable().optional();

export const GovernanceToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('get_model_provider_policy') }),
  z.object({
    action: z.literal('replace_model_provider_policy'),
    approved_provider_ids: z.array(governanceProviderId).max(1000)
  }),
  z.object({ action: z.literal('get_catalog_component_policy') }),
  z.object({ action: z.literal('replace_catalog_component_policy'), blocked: governancePolicyKeys }),
  z.object({ action: z.literal('get_catalog_template_policy') }),
  z.object({ action: z.literal('replace_catalog_template_policy'), blocked: governancePolicyKeys }),
  z.object({ action: z.literal('get_catalog_policy_usage') }),
  z.object({
    action: z.literal('get_catalog_policy_usage_flows'),
    component: governancePolicyKey,
    limit: z.number().int().min(1).max(500).optional()
  }),
  z.object({ action: z.literal('get_policy_bundle') }),
  z.object({
    action: z.literal('replace_policy_bundle'),
    expected_revision: z.number().int().min(1),
    approved_provider_ids: z.array(governanceProviderId).max(1000),
    blocked_component_keys: governancePolicyKeys,
    blocked_template_keys: governancePolicyKeys,
    blocked_model_keys: governancePolicyKeys,
    approved_integration_provider_ids: z.array(governanceIntegrationProviderId).max(1000),
    blocked_integration_action_keys: governanceIntegrationActionKeys,
    approved_trigger_kinds: triggerKindsSchema.optional(),
    reason: governancePolicyReason
  }),
  z.object({
    action: z.literal('list_policy_bundle_history'),
    limit: z.number().int().min(1).max(200).optional(),
    before_revision: z.number().int().min(1).nullable().optional()
  }),
  z.object({
    action: z.literal('rollback_policy_bundle'),
    revision: z.number().int().min(1),
    expected_revision: z.number().int().min(1),
    reason: governancePolicyReason
  })
]);

// MCP server config (shared)
const mcpServerConfigShape = {
  command: z.string().optional(),
  args: z.array(z.string()).optional(),
  env: z.record(z.string(), z.string()).optional(),
  url: z.string().optional(),
  headers: z.record(z.string(), z.string()).optional()
};

// MCP server tool schema
export const McpServerToolSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('list'), action_count: z.boolean().optional() }),
  z.object({ action: z.literal('get'), server_name: z.string().min(1) }),
  z.object({
    action: z.literal('create'),
    server_name: z.string().min(1),
    config: z.object(mcpServerConfigShape)
  }),
  z.object({
    action: z.literal('update'),
    server_name: z.string().min(1),
    config: z.object(mcpServerConfigShape)
  }),
  z.object({ action: z.literal('delete'), server_name: z.string().min(1) })
]);

// MCP project tool schema
export const McpProjectToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('get_config'),
    project_id: uuidSchema('project ID'),
    mcp_enabled: z.boolean().optional()
  }),
  z.object({
    action: z.literal('update_config'),
    project_id: uuidSchema('project ID'),
    settings: z.array(z.record(z.string(), z.unknown())),
    auth_settings: z.record(z.string(), z.unknown()).optional()
  }),
  z.object({ action: z.literal('get_installed'), project_id: uuidSchema('project ID') }),
  z.object({
    action: z.literal('install'),
    project_id: uuidSchema('project ID'),
    client: z.string().min(1),
    transport: z.enum(['sse', 'streamablehttp']).optional()
  }),
  z.object({ action: z.literal('get_composer_url'), project_id: uuidSchema('project ID') })
]);

// Trace tool schema
export const TraceToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('list'),
    flow_id: z.string().optional(),
    session_id: z.string().optional(),
    status: z.enum(['unset', 'ok', 'error']).optional(),
    query: z.string().optional(),
    start_time: z.string().optional(),
    end_time: z.string().optional(),
    ...paginationSchema
  }),
  z.object({ action: z.literal('get'), trace_id: z.string().min(1) }),
  z.object({ action: z.literal('delete'), trace_id: z.string().min(1) }),
  z.object({ action: z.literal('delete_by_flow'), flow_id: z.string().min(1) })
]);

// Response tool schema
export const ResponseToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'),
    model: z.string().min(1),
    input: z.string().min(1),
    stream: z.boolean().optional(),
    background: z.boolean().optional(),
    previous_response_id: z.string().optional(),
    include: z.array(z.string()).optional(),
    tools: z.array(z.record(z.string(), z.unknown())).optional()
  })
]);

// Authz tool schema (Langflow 1.10.0)
export const AuthzToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('list_roles'),
    is_system: z.boolean().optional(),
    name: z.string().optional(),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({ action: z.literal('get_role'), role_id: uuidSchema('role ID') }),
  z.object({
    action: z.literal('create_role'),
    name: z.string().min(1).max(255),
    description: z.string().optional(),
    permissions: z.array(z.string()).optional(),
    parent_role_id: uuidSchema('parent role ID').optional()
  }),
  z.object({
    action: z.literal('update_role'),
    role_id: uuidSchema('role ID'),
    name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    permissions: z.array(z.string()).optional(),
    parent_role_id: uuidSchema('parent role ID').optional()
  }),
  z.object({ action: z.literal('delete_role'), role_id: uuidSchema('role ID') }),
  z.object({
    action: z.literal('list_role_assignments'),
    user_id: uuidSchema('user ID').optional(),
    role_id: uuidSchema('role ID').optional(),
    domain_type: z.string().optional(),
    domain_id: uuidSchema('domain ID').optional(),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({
    action: z.literal('create_role_assignment'),
    user_id: uuidSchema('user ID'),
    role_id: uuidSchema('role ID'),
    domain_type: z.enum(['global', 'org', 'workspace', 'project']).optional(),
    domain_id: uuidSchema('domain ID').optional()
  }),
  z.object({
    action: z.literal('delete_role_assignment'),
    assignment_id: uuidSchema('assignment ID')
  }),
  z.object({
    action: z.literal('list_teams'),
    search: z.string().optional(),
    is_active: z.boolean().optional(),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({ action: z.literal('get_team'), team_id: uuidSchema('team ID') }),
  z.object({
    action: z.literal('create_team'),
    team_name: z.string().min(1).max(255),
    adom_name: z.string().min(1).max(255),
    description: z.string().optional(),
    is_active: z.boolean().optional()
  }),
  z.object({
    action: z.literal('update_team'),
    team_id: uuidSchema('team ID'),
    team_name: z.string().min(1).max(255).optional(),
    adom_name: z.string().min(1).max(255).optional(),
    description: z.string().optional(),
    is_active: z.boolean().optional()
  }),
  z.object({ action: z.literal('delete_team'), team_id: uuidSchema('team ID') }),
  z.object({
    action: z.literal('list_team_members'),
    team_id: uuidSchema('team ID'),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({
    action: z.literal('add_team_member'),
    team_id: uuidSchema('team ID'),
    user_id: uuidSchema('user ID'),
    source: z.literal('manual').optional()
  }),
  z.object({
    action: z.literal('remove_team_member'),
    team_id: uuidSchema('team ID'),
    user_id: uuidSchema('user ID')
  }),
  z.object({
    action: z.literal('list_shares'),
    resource_type: z.string().optional(),
    resource_id: z.string().min(1).optional(),
    target_id: uuidSchema('target ID').optional(),
    scope: z.string().optional(),
    limit: z.number().int().positive().optional(),
    offset: z.number().int().nonnegative().optional()
  }),
  z.object({ action: z.literal('get_share'), share_id: uuidSchema('share ID') }),
  z.object({
    action: z.literal('create_share'),
    resource_type: z.enum(['flow', 'deployment', 'project', 'knowledge_base', 'variable', 'file']),
    resource_id: z.string().min(1),
    scope: z.enum(['private', 'team', 'user', 'public']),
    target_id: uuidSchema('target ID').optional(),
    permission_level: z.enum(['read', 'write', 'execute', 'admin']).optional()
  }),
  z.object({
    action: z.literal('update_share'),
    share_id: uuidSchema('share ID'),
    permission_level: z.enum(['read', 'write', 'execute', 'admin'])
  }),
  z.object({ action: z.literal('delete_share'), share_id: uuidSchema('share ID') }),
  z.object({
    action: z.literal('audit'),
    user_id: uuidSchema('user ID').optional(),
    actor_type: z.enum(['user', 'api_key', 'unknown', 'anonymous_public']).optional(),
    actor_id: uuidSchema('actor ID').optional(),
    resource_type: z.string().optional(),
    resource_id: z.string().min(1).optional(),
    audit_action: z.string().optional(),
    exclude_action: z.array(z.string()).optional(),
    result: z.enum(['allow', 'deny', 'owner_override', 'skip']).optional(),
    event: z.array(z.string()).optional(),
    exclude_event: z.array(z.string()).optional(),
    since: z.string().optional(),
    until: z.string().optional(),
    page: z.number().int().positive().optional(),
    size: z.number().int().positive().max(200).optional()
  }),
  z.object({
    action: z.literal('my_permissions'),
    resource_type: z.enum(['flow', 'deployment', 'project', 'knowledge_base', 'variable', 'file', 'component']),
    resource_ids: z.array(z.string().min(1)).min(1),
    actions: z.array(z.string()).optional(),
    domain: z.string().optional()
  })
]);

// Memory base tool schema (Langflow 1.12.3)
export const MemoryToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('create'),
    name: z.string().min(1),
    flow_id: uuidSchema('flow ID'),
    threshold: z.number().int().optional(),
    auto_capture: z.boolean().optional(),
    embedding_provider: z.string().optional(),
    embedding_model: z.string().optional(),
    preprocessing: z.boolean().optional(),
    preproc_model: z.string().optional(),
    preproc_instructions: z.string().optional(),
    preproc_kill_phrase: z.string().optional()
  }),
  z.object({
    action: z.literal('list'),
    flow_id: uuidSchema('flow ID').optional(),
    ...paginationSchema
  }),
  z.object({ action: z.literal('get'), memory_base_id: uuidSchema('memory base ID') }),
  z.object({
    action: z.literal('list_sessions'),
    memory_base_id: uuidSchema('memory base ID'),
    ...paginationSchema
  }),
  z.object({
    action: z.literal('list_messages'),
    memory_base_id: uuidSchema('memory base ID'),
    session_id: z.string().optional(),
    ...paginationSchema
  }),
  z.object({
    action: z.literal('update'),
    memory_base_id: uuidSchema('memory base ID'),
    name: z.string().min(1).optional(),
    threshold: z.number().int().optional(),
    auto_capture: z.boolean().optional()
  }),
  z.object({ action: z.literal('delete'), memory_base_id: uuidSchema('memory base ID') }),
  z.object({
    action: z.literal('flush'),
    memory_base_id: uuidSchema('memory base ID'),
    session_id: z.string().min(1)
  }),
  z.object({ action: z.literal('mismatch'), memory_base_id: uuidSchema('memory base ID') }),
  z.object({ action: z.literal('regenerate'), memory_base_id: uuidSchema('memory base ID') })
]);

// Extension tool schema (Langflow 1.10.0)
export const ExtensionToolSchema = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('reload'),
    extension_id: z.string().min(1),
    bundle_name: z.string().min(1)
  }),
  z.object({ action: z.literal('events'), since: z.number().optional() })
]);

// Export type inferences
export type FlowToolInput = z.infer<typeof FlowToolSchema>;
export type FlowExecutionToolInput = z.infer<typeof FlowExecutionToolSchema>;
export type BuildToolInput = z.infer<typeof BuildToolSchema>;
export type FolderToolInput = z.infer<typeof FolderToolSchema>;
export type ProjectToolInput = z.infer<typeof ProjectToolSchema>;
export type VariableToolInput = z.infer<typeof VariableToolSchema>;
export type KnowledgeBaseToolInput = z.infer<typeof KnowledgeBaseToolSchema>;
export type FileToolInput = z.infer<typeof FileToolSchema>;
export type MonitorToolInput = z.infer<typeof MonitorToolSchema>;
export type UserToolInput = z.infer<typeof UserToolSchema>;
export type AuthToolInput = z.infer<typeof AuthToolSchema>;
export type StoreToolInput = z.infer<typeof StoreToolSchema>;
export type RegistrationToolInput = z.infer<typeof RegistrationToolSchema>;
export type ValidationToolInput = z.infer<typeof ValidationToolSchema>;
export type SystemToolInput = z.infer<typeof SystemToolSchema>;
export type FlowVersionToolInput = z.infer<typeof FlowVersionToolSchema>;
export type FileV2ToolInput = z.infer<typeof FileV2ToolSchema>;
export type ModelToolInput = z.infer<typeof ModelToolSchema>;
export type AgenticToolInput = z.infer<typeof AgenticToolSchema>;
export type WorkflowToolInput = z.infer<typeof WorkflowToolSchema>;
export type A2aToolInput = z.infer<typeof A2aToolSchema>;
export type GovernanceToolInput = z.infer<typeof GovernanceToolSchema>;
export type McpServerToolInput = z.infer<typeof McpServerToolSchema>;
export type McpProjectToolInput = z.infer<typeof McpProjectToolSchema>;
export type TraceToolInput = z.infer<typeof TraceToolSchema>;
export type ResponseToolInput = z.infer<typeof ResponseToolSchema>;
export type AuthzToolInput = z.infer<typeof AuthzToolSchema>;
export type MemoryToolInput = z.infer<typeof MemoryToolSchema>;
export type ExtensionToolInput = z.infer<typeof ExtensionToolSchema>;
