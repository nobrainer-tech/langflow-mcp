export interface MCPServerConfig {
  port: number;
  host: string;
  authToken?: string;
}

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: {
    type: string;
    properties: Record<string, any>;
    required?: string[];
    additionalProperties?: boolean | Record<string, any>;
  };
  outputSchema?: {
    type: string;
    properties: Record<string, any>;
    required?: string[];
    additionalProperties?: boolean | Record<string, any>;
  };
  annotations?: {
    readOnlyHint?: boolean;
    destructiveHint?: boolean;
    idempotentHint?: boolean;
    openWorldHint?: boolean;
  };
}

export interface LangflowConfig {
  baseUrl: string;
  apiKey: string;
  timeout?: number;
}

export interface FlowCreate {
  name: string;
  description?: string;
  data?: any;
  folder_id?: string;
}

export interface FlowRead {
  id: string;
  name: string;
  description?: string;
  data?: any;
  user_id: string;
  folder_id?: string;
  created_at: string;
  updated_at: string;
}

export interface PublicFlowCapabilities {
  can_read: boolean;
  can_execute: boolean;
}

export interface PublicFlowRead extends FlowRead {
  public_access: PublicFlowCapabilities;
}

export interface FlowUpdate {
  name?: string;
  description?: string;
  data?: any;
  folder_id?: string;
}

export interface ComponentInfo {
  name: string;
  display_name: string;
  description: string;
  type: string;
}

export interface ListFlowsParams {
  page?: number;
  size?: number;
  folder_id?: string;
  components_only?: boolean;
  get_all?: boolean;
  /** Ask Langflow for the flows without their content. */
  header_flows?: boolean;
}

export interface DeleteFlowsRequest {
  flow_ids: string[];
}

export interface RunFlowRequest {
  input_value?: string;
  output_component?: string;
  output_type?: string;
  input_type?: string;
  session_id?: string;
  tweaks?: Record<string, unknown>;
}

export interface RunResponse {
  outputs: any[];
  session_id: string;
  [key: string]: any;
}

export interface SimplifiedAPIRequest {
  input_value?: string;
  input_type?: string;
  output_component?: string;
  output_type?: string;
  session_id?: string;
  tweaks?: Record<string, unknown>;
  context?: Record<string, unknown>;
}

export interface FolderRead {
  id: string;
  name: string;
  description?: string;
  parent_id?: string;
  created_at: string;
  updated_at: string;
}

export interface FolderCreate {
  name: string;
  description?: string;
  parent_id?: string;
}

export interface FolderUpdate {
  name?: string;
  description?: string;
  parent_id?: string;
}

export interface ListFoldersParams {
  page?: number;
  size?: number;
}

export interface ProjectRead {
  id: string;
  name: string;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectCreate {
  name: string;
  description?: string;
}

export interface ProjectUpsertRequest {
  name: string;
  description?: string | null;
  auth_settings?: Record<string, unknown> | null;
  components_list?: string[] | null;
  flows_list?: string[] | null;
}

export interface ProjectUpdate {
  name?: string;
  description?: string;
}

export interface ListProjectsParams {
  page?: number;
  size?: number;
}

export interface VariableRead {
  id: string;
  name: string;
  value: string;
  type?: string;
  default_fields?: string[];
  created_at: string;
  updated_at: string;
}

export interface VariableCreate {
  name: string;
  value: string;
  type?: string;
  default_fields?: string[];
}

export interface VariableUpdate {
  name?: string;
  value?: string;
  type?: string;
}

export interface FileUpload {
  name: string;
  content: string;
  type?: string;
}

export interface BuildFlowRequest {
  inputs?: Record<string, unknown>;
  data?: Record<string, unknown>;
  files?: string[];
}

export interface BuildFlowParams {
  stop_component_id?: string;
  start_component_id?: string;
  log_builds?: boolean;
  flow_name?: string;
  event_delivery?: 'polling' | 'streaming' | 'direct';
}

export interface BuildFlowResponse {
  job_id: string;
}

export interface BuildStatusResponse {
  [key: string]: any;
}

export interface CancelBuildResponse {
  success: boolean;
  message?: string;
  cancelled?: boolean;
}

export interface KnowledgeBaseInfo {
  name: string;
  description?: string;
  [key: string]: any;
}

export interface BulkDeleteKnowledgeBasesRequest {
  kb_names: string[];
}

export interface FileListItem {
  name: string;
  path: string;
  size?: number;
  modified?: string;
}

export interface ValidateCodeRequest {
  code: string;
}

export interface ValidateCodeResponse {
  valid: boolean;
  is_valid: boolean;
  errors?: string[];
  warnings?: string[];
}

export interface ValidatePromptRequest {
  prompt: string;
}

export interface ValidatePromptResponse {
  valid: boolean;
  errors?: string[];
  variables?: string[];
}

export interface StoreComponent {
  id: string;
  name: string;
  description?: string;
  tags?: string[];
  [key: string]: any;
}

export interface ListStoreComponentsParams {
  component_id?: string;
  search?: string;
  private?: boolean;
  is_component?: boolean;
  tags?: string[];
  sort?: string[];
  liked?: boolean;
  filter_by_user?: boolean;
  fields?: string[];
  page?: number;
  limit?: number;
  category?: string;
}

export interface StoreTag {
  name: string;
  count?: number;
}

export interface UserLike {
  component_id: string;
  liked_at?: string;
}

export interface InputValueRequest {
  components?: string[] | null;
  input_value?: string | null;
  session?: string | null;
  type?: 'chat' | 'text' | 'any' | null;
  client_request_time?: number | null;
}

export interface RunFlowAdvancedRequest {
  inputs?: InputValueRequest[] | null;
  outputs?: string[] | null;
  tweaks?: Record<string, unknown> | null;
  session_id?: string | null;
}

export interface RunFlowSessionRequest {
  input_value?: string;
  input_type?: string;
  output_type?: string;
  output_component?: string;
  tweaks?: Record<string, unknown>;
  session_id: string;
  context?: Record<string, unknown>;
}

export interface RegistrationResponse {
  email?: string;
  registered: boolean;
}

export interface ProcessFlowRequest {
  inputs?: Record<string, unknown>;
  tweaks?: Record<string, unknown>;
}

export interface PredictFlowRequest {
  inputs?: Record<string, unknown>;
  tweaks?: Record<string, unknown>;
}

export interface MonitorBuildsParams {
  flow_id: string;
}

export interface VertexBuildMapModel {
  vertex_builds: {
    [vertexId: string]: any[];
  };
}

export interface MonitorMessagesParams {
  flow_id?: string;
  session_id?: string;
  sender?: string;
  sender_name?: string;
  order_by?: string;
  limit?: number;
  offset?: number;
  order?: 'ASC' | 'DESC';
}

export interface MessageResponse {
  id: string;
  session_id: string;
  sender: string;
  sender_name?: string;
  text: string;
  timestamp: string;
  context_id?: string;
  [key: string]: any;
}

export interface MonitorSessionsParams {
  flow_id?: string;
  limit?: number;
  offset?: number;
}

export interface DeleteMonitorMessagesRequest {
  message_ids: string[];
}

export interface MigrateSessionParams {
  old_session_id: string;
  new_session_id: string;
}

export interface MonitorTransactionsParams {
  flow_id: string;
  page?: number;
  size?: number;
}

export interface TransactionResponse {
  [key: string]: any;
}

export interface BuildVerticesRequest {
  data?: Record<string, unknown>;
  stop_component_id?: string;
  start_component_id?: string;
  vertex_ids?: string[];
}

export interface VerticesOrderResponse {
  ids: string[];
  run_id: string;
  [key: string]: any;
}

export interface StreamVertexBuildParams {
  flow_id: string;
  vertex_id: string;
}

export interface VersionResponse {
  version: string;
  [key: string]: any;
}

export interface UserRead {
  id: string;
  username: string;
  email?: string;
  is_active?: boolean;
  is_superuser?: boolean;
  profile_image?: string;
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export interface UserDeletionResponse {
  detail: string;
  request_id: string;
}

export interface UserCreate {
  username: string;
  password: string;
  email?: string;
  profile_image?: string;
  [key: string]: any;
}

export interface UserUpdate {
  username?: string;
  password?: string;
  profile_image?: string;
  is_active?: boolean;
  is_superuser?: boolean;
  [key: string]: any;
}

export interface ListUsersParams {
  skip?: number;
  limit?: number;
}

export interface ApiKeyRead {
  id: string;
  name: string;
  api_key?: string; // WARNING: Only present on creation, store securely!
  created_at: string;
  last_used_at?: string;
  total_uses?: number;
  is_active?: boolean;
  [key: string]: any;
}

export interface ApiKeyCreate {
  name: string;
}

export interface CustomComponentRead {
  id: string;
  name: string;
  code: string;
  description?: string;
  return_type?: string;
  created_at: string;
  updated_at: string;
  [key: string]: any;
}

export interface CustomComponentCreate {
  code: string;
  name: string;
  description?: string;
  return_type?: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  [key: string]: any;
}

export interface BatchFlowCreate {
  flows: FlowCreate[];
}

export interface TaskStatusResponse {
  task_id: string;
  status: string;
  result?: any;
  error?: string;
  [key: string]: any;
}

export interface StarterProject {
  id: string;
  name: string;
  description?: string;
  data?: any;
  [key: string]: any;
}

export interface ElevenLabsVoice {
  voice_id: string;
  name: string;
  [key: string]: any;
}

export interface HealthResponse {
  status: string;
  [key: string]: any;
}

// --- Langflow 1.9.x additional endpoints ---

export interface FlowEventCreate {
  type:
    | 'component_added'
    | 'component_removed'
    | 'component_configured'
    | 'connection_added'
    | 'connection_removed'
    | 'flow_updated'
    | 'flow_settled';
  summary?: string;
}

export interface ListFlowVersionsParams {
  limit?: number;
  offset?: number;
  deployment_provider_id?: string;
}

export interface FlowEventsParams {
  since?: number;
}

export interface DetectVarsRequest {
  flow_version_ids: string[];
}

export interface DetectVarsResponse {
  variables: string[];
}

export interface UpdateCustomComponentRequest {
  code: string;
  field: string;
  template: Record<string, any>;
  field_value?: any;
  frontend_node?: Record<string, any>;
  tool_mode?: boolean;
}

export interface StoreComponentCreate {
  name: string;
  description: string | null;
  data: Record<string, any>;
  tags: string[] | null;
  is_component: boolean | null;
  parent?: string;
  last_tested_version?: string;
  private?: boolean;
  [key: string]: any;
}

export interface OpenAIResponsesRequest {
  model: string;
  input: string;
  stream?: boolean;
  background?: boolean;
  previous_response_id?: string;
  include?: string[];
  tools?: any[];
  [key: string]: any;
}

export interface CreateUserRequest {
  username: string;
  password: string;
  optins?: Record<string, any>;
  [key: string]: any;
}

export interface UploadFileV2Params {
  append?: boolean;
  ephemeral?: boolean;
}

export interface GetFileV2Params {
  return_content?: boolean;
}

export interface CreateKnowledgeBaseRequest {
  name: string;
  embedding_provider: string;
  embedding_model: string;
  column_config?: any[];
}

export interface ListKnowledgeBaseChunksParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface KnowledgeBaseFile {
  buffer: Buffer;
  filename?: string;
}

export interface MessageUpdate {
  context_id?: string;
  edit?: boolean;
  error?: boolean;
  files?: string[];
  properties?: Record<string, any>;
  sender?: string;
  sender_name?: string;
  session_id?: string;
  session_metadata?: Record<string, any>;
  text?: string;
  [key: string]: any;
}

export interface SharedMessagesParams {
  source_flow_id: string;
  session_id?: string;
  order_by?: string;
  limit?: number;
  offset?: number;
  order?: 'ASC' | 'DESC';
}

export interface MigrateSharedSessionParams {
  new_session_id: string;
  source_flow_id: string;
}

export interface ListTracesParams {
  flow_id?: string;
  session_id?: string;
  status?: 'unset' | 'ok' | 'error';
  query?: string;
  start_time?: string;
  end_time?: string;
  page?: number;
  size?: number;
}

export interface ListModelsParams {
  provider?: string;
  model_name?: string;
  model_type?: string;
  include_unsupported?: boolean;
  include_deprecated?: boolean;
  tool_calling?: boolean;
  reasoning?: boolean;
  search?: string;
  preview?: boolean;
  deprecated?: boolean;
  not_supported?: boolean;
  purpose?: ModelProviderReadPurpose;
  [key: string]: any;
}

export type ModelProviderReadPurpose = 'use' | 'configure';

export interface ModelProviderPurposeParams {
  purpose?: ModelProviderReadPurpose;
}

export interface ModelProviderDescriptor {
  provider_id: string;
  display_name: string;
  provider: string;
}

export interface ModelProviderPolicy {
  approved_provider_ids: string[];
  registered_providers: ModelProviderDescriptor[];
  managed_externally: boolean;
}

export interface ModelProviderPolicyWrite {
  approved_provider_ids: string[];
}

export interface EnabledProvidersParams {
  providers?: string[];
  purpose?: ModelProviderReadPurpose;
}

export interface EnabledModelsParams {
  model_names?: string[];
  purpose?: ModelProviderReadPurpose;
}

export interface ModelStatusUpdate {
  provider: string;
  model_id: string;
  enabled: boolean;
}

export interface DefaultModelTypeParams {
  model_type: string;
}

export interface DefaultModelRequest {
  provider: string;
  model_name: string;
  model_type: string;
}

export interface ValidateProviderRequest {
  provider: string;
  variables: Record<string, any>;
}

export interface ValidateProviderResponse {
  valid: boolean;
  error?: string;
  [key: string]: any;
}

export interface AssistantRequest {
  flow_id: string;
  input_value?: string | null;
  iterations_limit?: number | null;
  max_retries?: number | null;
  session_id?: string | null;
  component_id?: string | null;
  field_name?: string | null;
  model_name?: string | null;
  provider?: string | null;
  history_limit?: number | null;
}

export interface HeadlessAssistantRequest {
  instruction: string;
  flow_id?: string | null;
  provider?: string | null;
  model_name?: string | null;
  session_id?: string | null;
}

export interface GetWorkflowResultParams {
  job_id?: string;
}

export interface RunWorkflowRequest {
  flow_id: string;
  input_value?: string;
  mode?: 'sync' | 'stream' | 'background';
  stream_protocol?: string;
  expose_graph_state?: boolean | null;
  data?: Record<string, unknown> | null;
  files?: string[] | null;
  globals?: Record<string, string>;
  idempotency_key?: string | null;
  output_ids?: string[] | null;
  session_id?: string | null;
  start_component_id?: string | null;
  stop_component_id?: string | null;
  tweaks?: Record<string, unknown>;
}

export interface StopWorkflowResponse {
  job_id: string;
  message?: string;
  [key: string]: any;
}

export interface ListMcpServersParams {
  action_count?: boolean;
}

export interface MCPProjectConfigParams {
  mcp_enabled?: boolean;
}

export interface MCPProjectUpdateRequest {
  settings: any[];
  auth_settings?: Record<string, any>;
}

export interface MCPInstallRequest {
  client: string;
  transport?: 'sse' | 'streamablehttp';
  [key: string]: any;
}

export interface MCPServerConfigBody {
  command?: string;
  args?: string[];
  env?: Record<string, string>;
  url?: string;
  headers?: Record<string, string>;
  [key: string]: any;
}

export interface WebhookEventsParams {
  user_id?: string;
}

// --- Langflow 1.10.0 additional endpoints ---

// authz: roles
export interface ListAuthzRolesParams {
  is_system?: boolean;
  name?: string;
  limit?: number;
  offset?: number;
}

export interface AuthzRoleCreate {
  name: string;
  description?: string;
  permissions?: string[];
  parent_role_id?: string;
}

export interface AuthzRoleUpdate {
  name?: string;
  description?: string;
  permissions?: string[];
  parent_role_id?: string;
}

// authz: role assignments
export interface ListAuthzRoleAssignmentsParams {
  user_id?: string;
  role_id?: string;
  domain_type?: string;
  domain_id?: string;
  limit?: number;
  offset?: number;
}

export interface AuthzRoleAssignmentCreate {
  user_id: string;
  role_id: string;
  domain_type?: 'global' | 'org' | 'workspace' | 'project';
  domain_id?: string;
}

// authz: teams
export interface ListAuthzTeamsParams {
  search?: string;
  is_active?: boolean;
  limit?: number;
  offset?: number;
}

export interface AuthzTeamCreate {
  team_name: string;
  adom_name: string;
  description?: string;
  is_active?: boolean;
}

export interface AuthzTeamUpdate {
  team_name?: string;
  adom_name?: string;
  description?: string;
  is_active?: boolean;
}

export interface ListAuthzTeamMembersParams {
  limit?: number;
  offset?: number;
}

export interface AuthzTeamMemberCreate {
  user_id: string;
  source?: 'manual';
}

// authz: shares
export interface ListAuthzSharesParams {
  resource_type?: string;
  resource_id?: string;
  target_id?: string;
  scope?: string;
  limit?: number;
  offset?: number;
}

export interface AuthzShareCreate {
  resource_type: 'flow' | 'deployment' | 'project' | 'knowledge_base' | 'variable' | 'file';
  resource_id: string;
  scope: 'private' | 'team' | 'user' | 'public';
  target_id?: string;
  permission_level?: 'read' | 'write' | 'execute' | 'admin';
}

export interface AuthzShareUpdate {
  permission_level: 'read' | 'write' | 'execute' | 'admin';
}

// authz: audit
export interface AuthzAuditParams {
  user_id?: string;
  actor_type?: 'user' | 'api_key' | 'unknown' | 'anonymous_public';
  actor_id?: string;
  resource_type?: string;
  resource_id?: string;
  action?: string;
  exclude_action?: string[];
  result?: 'allow' | 'deny' | 'owner_override' | 'skip';
  event?: string[];
  exclude_event?: string[];
  since?: string;
  until?: string;
  page?: number;
  size?: number;
}

// authz: effective permissions (me)
export interface EffectivePermissionsRequest {
  resource_type: 'flow' | 'deployment' | 'project' | 'knowledge_base' | 'variable' | 'file' | 'component';
  resource_ids: string[];
  actions?: string[];
  domain?: string;
}

// MemoryBases (hidden/experimental router in Langflow OpenAPI)
export interface ListMemoryBasesParams {
  flow_id?: string;
  page?: number;
  size?: number;
}

export interface MemoryBaseCreate {
  name: string;
  flow_id: string;
  threshold?: number;
  auto_capture?: boolean;
  embedding_provider?: string;
  embedding_model?: string;
  preprocessing?: boolean;
  preproc_model?: string;
  preproc_instructions?: string;
  preproc_kill_phrase?: string;
}

export interface MemoryBaseUpdate {
  name?: string;
  threshold?: number;
  auto_capture?: boolean;
}

export interface ListMemoryBaseSessionsParams {
  page?: number;
  size?: number;
}

export interface ListMemoryBaseMessagesParams {
  session_id?: string;
  page?: number;
  size?: number;
}

export interface MemoryBaseFlushRequest {
  session_id: string;
}

// Knowledge base overhaul (new in 1.10.0)
export interface TestKnowledgeBaseConnectionRequest {
  backend_type: string;
  backend_config?: Record<string, any>;
}

export interface IngestKnowledgeBaseFolderRequest {
  path: string;
  recursive?: boolean;
  extensions?: string[];
  max_file_size_bytes?: number;
  source_name?: string;
  chunk_size?: number;
  chunk_overlap?: number;
  separator?: string;
  metadata?: Record<string, any>;
  per_file_metadata?: Record<string, Record<string, any>>;
}

export interface IngestKnowledgeBaseConnectorRequest {
  source_type: string;
  source_config?: Record<string, any>;
  source_name?: string;
  chunk_size?: number;
  chunk_overlap?: number;
  separator?: string;
}

export interface ListKnowledgeBaseRunsParams {
  page?: number;
  limit?: number;
}

// Extensions
export interface ExtensionEventsParams {
  since?: number;
}

// Agentic file system + sessions (new in 1.10.0)
export interface AgenticFileParams {
  path: string;
  download?: boolean;
}

export interface ResetAgenticSessionParams {
  session_id?: string;
}

// --- Langflow 1.11.x additional endpoints ---

// A2A (Agent-to-Agent) protocol
export interface A2aJsonRpcRequest {
  jsonrpc?: string;
  method: string;
  params?: Record<string, unknown> | unknown[];
  id?: string | number;
  [key: string]: unknown;
}

// Workflows V2 — human-in-the-loop & public execution
export interface ListPendingWorkflowsParams {
  flow_id: string;
}

export interface ResumeWorkflowRequest {
  request_id: string;
  decision?: Record<string, unknown> | null;
}

export interface PublicWorkflowRunRequest {
  flow_id: string;
  input_value?: string;
  mode?: 'stream';
  stream_protocol?: string;
  files?: string[] | null;
  session_id?: string | null;
  start_component_id?: string | null;
  stop_component_id?: string | null;
}

export interface BuildPublicFlowRequest {
  inputs?: InputValueRequest | null;
  files?: string[] | null;
}

export interface BuildPublicFlowParams {
  stop_component_id?: string | null;
  start_component_id?: string | null;
  log_builds?: boolean | null;
  flow_name?: string | null;
  event_delivery?: 'polling' | 'streaming' | 'direct';
}

// --- Langflow 1.12.x additional endpoints ---

export interface CatalogPolicyBlockedSet {
  blocked: string[];
}

export interface CatalogPolicyRead {
  blocked: string[];
  managed_externally: boolean;
}

export interface CatalogPolicyUsageRead {
  components: Record<string, number>;
  flows_scanned: number;
}

export interface CatalogPolicyUsageFlowsParams {
  component: string;
  limit?: number;
}

export interface CatalogPolicyUsageFlowRef {
  id: string;
  name: string;
}

export interface CatalogPolicyUsageFlowsRead {
  component: string;
  total: number;
  flows: CatalogPolicyUsageFlowRef[];
}

export interface PolicyBundleRead {
  revision: number;
  initialized: boolean;
  source: string;
  approved_provider_ids: string[];
  blocked_component_keys: string[];
  blocked_template_keys: string[];
  blocked_model_keys: string[];
  approved_integration_provider_ids: string[];
  blocked_integration_action_keys: string[];
  /** Langflow 1.14+: null allows every trigger kind, an empty list blocks all. */
  approved_trigger_kinds?: string[] | null;
  content_hash: string;
  created_at: string | null;
  created_by: string | null;
  reason: string | null;
  rollback_of_revision: number | null;
  managed_externally: boolean;
}

export interface PolicyBundleWrite {
  expected_revision: number;
  approved_provider_ids: string[];
  blocked_component_keys: string[];
  blocked_template_keys: string[];
  blocked_model_keys: string[];
  approved_integration_provider_ids: string[];
  blocked_integration_action_keys: string[];
  /** Omit to keep the current value; null allows every trigger kind, an empty list blocks all. */
  approved_trigger_kinds?: string[] | null;
  reason?: string | null;
}

export interface PolicyBundleHistoryParams {
  limit?: number;
  before_revision?: number | null;
}

export interface PolicyBundleHistoryRead {
  items: PolicyBundleRead[];
  next_before_revision: number | null;
}

export interface PolicyBundleRollbackWrite {
  expected_revision: number;
  reason?: string | null;
}
