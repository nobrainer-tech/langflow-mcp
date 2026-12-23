import { apiTools } from './tools-api';
import { ToolDefinition } from '../types';

export const langflowMCPTools: ToolDefinition[] = [
  ...apiTools,
  {
    name: 'create_flow',
    description: `Create a new Langflow workflow with optional configuration and organization.

Purpose: Initialize a new flow in your Langflow instance. Use this to create workflows from scratch or with predefined structure. The flow can be organized into folders and configured with initial data including nodes, edges, and component settings.

Parameters:
- name (required, string, max: 255 chars): The display name of the flow (must be unique within folder)
- description (optional, string): Brief explanation of flow's purpose and functionality
- data (optional, object): Initial flow configuration containing nodes, edges, and component definitions
- folder_id (optional, UUID string): ID of parent folder for organization (use list_folders to get valid IDs)

Returns: FlowRead object containing:
- id (UUID): Newly created flow's unique identifier (save this for future operations)
- name (string): Flow display name
- description (string): Flow description
- folder_id (UUID): Parent folder if specified
- user_id (UUID): Owner user identifier
- created_at, updated_at (ISO timestamps): Creation and modification timestamps
- data (object): Complete flow structure with nodes and edges

Usage Examples:
1. Create minimal flow: { name: "My Workflow" }
2. Flow with description: { name: "Data Pipeline", description: "Processes user data" }
3. Flow in folder: { name: "API Flow", folder_id: "folder-uuid-here" }
4. Flow with structure: { name: "Chat Bot", data: { nodes: [...], edges: [...] } }

Best Practices:
- Use descriptive names that indicate flow purpose (e.g., "Customer Onboarding" not "Flow1")
- Add descriptions to document flow functionality for team collaboration
- Organize related flows using folder_id for better project management
- Start with minimal configuration, then use update_flow to add complexity
- Validate data structure before passing complex flow configurations

Common Errors:
- "Flow name already exists": Choose a unique name or specify different folder_id
- "Invalid folder ID": Ensure folder_id is valid UUID from list_folders
- "Name is required": Must provide name parameter
- "Data validation failed": Check that data object follows Langflow schema structure
- "Unauthorized": Verify LANGFLOW_API_KEY is valid

Related Tools:
- list_flows: View all created flows
- update_flow: Modify flow after creation
- get_flow: Retrieve full flow details by ID
- upload_flow: Import flow from JSON file instead of creating from scratch
- create_folder: Create folders before organizing flows`,
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'The name of the flow'
        },
        description: {
          type: 'string',
          description: 'Optional description of the flow'
        },
        data: {
          type: 'object',
          description: 'Optional flow data/configuration'
        },
        folder_id: {
          type: 'string',
          description: 'Optional folder ID to organize the flow'
        }
      },
      required: ['name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'list_flows',
    description: `List Langflow flows with flexible filtering and pagination.

Purpose: Retrieve flows from your Langflow instance with optional pagination and organization filters. Essential for discovering available workflows, managing large flow collections, and browsing flows within specific folders.

Parameters:
- page (optional, number, default: 1, min: 1): Page number for pagination
- size (optional, number, default: 50, max: 100): Number of flows per page
- folder_id (optional, UUID string): Filter flows within a specific folder
- components_only (optional, boolean, default: false): Return only component flows (reusable flow components)
- get_all (optional, boolean): Return every flow in one answer. Default: true, or false when page or size is given
- full (optional, boolean, default: false): Return the full content of every flow; one flow alone can be hundreds of kilobytes, so prefer get_flow

Returns: Array of short entries (with page or size, a page object holding them in items):
- id (UUID): Unique flow identifier
- name (string): Flow display name
- description (string): Flow purpose description
- folder_id (UUID): Parent folder if organized
- endpoint_name, is_component, updated_at: when Langflow sends them
The nodes and edges (data) are left out. Read one flow with get_flow.

Usage Examples:
1. List recent flows (default): {}
2. Paginate through flows: { page: 2, size: 20 }
3. Flows in specific folder: { folder_id: "uuid-here" }
4. Get all component flows: { components_only: true, get_all: true }

Best Practices:
- Filter by folder_id when working within organized projects
- Page through large instances with page and size
- Cache folder_id values to reduce API calls

Common Errors:
- "Page size cannot exceed 100": Reduce size parameter to 100 or less
- "Invalid folder ID format": Ensure folder_id is a valid UUID (use list_folders to get valid IDs)
- Empty results: Check if folder_id exists or try removing filters
- Connection timeout: Reduce page size or enable pagination instead of get_all

Related Tools:
- create_flow: Create new flows after listing existing ones
- get_flow: Retrieve complete flow details by ID from this list
- list_folders: Find valid folder_id values for filtering
- update_flow: Modify flows found in this list
- delete_flow: Remove flows identified in this list`,
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        size: {
          type: 'number',
          description: 'Number of items per page (default: 50, max: 100)'
        },
        folder_id: {
          type: 'string',
          description: 'Filter by folder ID'
        },
        components_only: {
          type: 'boolean',
          description: 'Return only components (default: false)'
        },
        get_all: {
          type: 'boolean',
          description: 'Get all flows without pagination (default: true, or false when page or size is given)'
        },
        full: {
          type: 'boolean',
          description: 'Return the full content of every flow (default: false); prefer get_flow for one flow'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_flow',
    description: `Retrieve complete details and configuration of a specific flow.

Purpose: Fetch comprehensive information about a flow including its full node graph, component configurations, connections, and metadata. Essential for inspecting flow structure, debugging workflows, and preparing flows for modification or execution.

Parameters:
- flow_id (required, UUID string): The unique identifier of the flow to retrieve (obtained from list_flows or create_flow)

Returns: FlowRead object containing:
- id (UUID): Flow's unique identifier
- name (string): Flow display name
- description (string): Flow purpose description
- folder_id (UUID): Parent folder identifier if organized
- user_id (UUID): Owner user identifier
- created_at, updated_at (ISO timestamps): Flow lifecycle timestamps
- data (object): Complete flow structure including:
  - nodes (array): All component nodes with their configurations
  - edges (array): Connections between nodes
  - viewport (object): Canvas positioning data
  - description (string): Flow-level documentation

Usage Examples:
1. Get flow details: { flow_id: "550e8400-e29b-41d4-a716-446655440000" }
2. Inspect before modification: { flow_id: "flow-uuid-from-list" }
3. Debug flow structure: { flow_id: "failing-flow-uuid" }

Best Practices:
- Use list_flows first to discover available flow_id values
- Cache flow data locally to reduce API calls when repeatedly accessing same flow
- Check updated_at timestamp to detect if flow changed since last retrieval
- Inspect data.nodes to understand flow's component structure
- Review data.edges to trace data flow between components
- Validate flow_id format (must be valid UUID) before making request

Common Errors:
- "Flow not found": flow_id doesn't exist or was deleted (verify with list_flows)
- "Invalid UUID format": flow_id must be valid UUID string (e.g., "550e8400-e29b-41d4-a716-446655440000")
- "Unauthorized": API key lacks permission to access this flow
- "Flow ID is required": Must provide flow_id parameter
- Connection timeout: Check Langflow instance availability and network connectivity

Related Tools:
- list_flows: Find available flow_id values
- update_flow: Modify flow configuration after retrieval
- run_flow: Execute flow after inspecting its structure
- build_flow: Compile and validate flow structure
- delete_flow: Remove flow after inspection confirms it's no longer needed`,
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'The ID of the flow to retrieve'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'update_flow',
    description: `Modify existing flow properties, configuration, or organization.

Purpose: Update flow metadata (name, description), modify flow structure (nodes, edges, components), or reorganize flows into different folders. Essential for maintaining flows, fixing configurations, renaming workflows, and managing project organization over time.

Parameters:
- flow_id (required, UUID string): Unique identifier of flow to update (from list_flows or get_flow)
- name (optional, string, max: 255 chars): New display name for the flow
- description (optional, string): Updated purpose and functionality description
- data (optional, object): New flow structure with nodes, edges, and component configurations
- folder_id (optional, UUID string): Move flow to different folder (use list_folders for valid IDs, null for root level)

Returns: FlowRead object containing:
- id (UUID): Flow's unique identifier (unchanged)
- name (string): Updated flow name
- description (string): Updated description
- folder_id (UUID): New folder location
- user_id (UUID): Owner identifier
- created_at (ISO timestamp): Original creation time (unchanged)
- updated_at (ISO timestamp): Timestamp of this update
- data (object): Complete updated flow structure

Usage Examples:
1. Rename flow: { flow_id: "flow-uuid", name: "Improved Customer Bot" }
2. Update description: { flow_id: "flow-uuid", description: "Processes customer inquiries with sentiment analysis" }
3. Move to folder: { flow_id: "flow-uuid", folder_id: "folder-uuid" }
4. Move to root: { flow_id: "flow-uuid", folder_id: null }
5. Update structure: { flow_id: "flow-uuid", data: { nodes: [...], edges: [...] } }
6. Rename and move: { flow_id: "flow-uuid", name: "New Name", folder_id: "folder-uuid" }

Best Practices:
- Get current flow data with get_flow before updating to avoid overwriting changes
- Only specify fields you want to change (partial updates supported)
- Rebuild flow with build_flow after data modifications to validate changes
- Use descriptive names and descriptions for team collaboration
- Update description when flow functionality changes significantly
- Move flows to appropriate folders to maintain organization
- Verify folder_id exists before moving (use list_folders)
- Update flow name if purpose or functionality changes

Common Errors:
- "Flow not found": flow_id doesn't exist or was deleted (verify with list_flows)
- "Flow name already exists": Choose unique name within target folder
- "Invalid folder ID": folder_id is not valid UUID (use list_folders to get valid IDs)
- "Folder not found": Specified folder_id doesn't exist
- "Invalid flow data structure": data object doesn't match Langflow schema
- "Concurrent modification": Flow was updated by another user (re-fetch with get_flow)
- "flow_id is required": Must provide flow_id parameter
- "Unauthorized": API key lacks permission to modify this flow

Related Tools:
- get_flow: Retrieve current flow state before updating
- build_flow: Validate flow after data modifications
- list_flows: Find flow_id for flows to update
- list_folders: Get valid folder_id values for reorganization
- create_flow: Create new flow instead of modifying existing one`,
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'The ID of the flow to update'
        },
        name: {
          type: 'string',
          description: 'New name for the flow'
        },
        description: {
          type: 'string',
          description: 'New description for the flow'
        },
        data: {
          type: 'object',
          description: 'New flow data/configuration'
        },
        folder_id: {
          type: 'string',
          description: 'New folder ID'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_flow',
    description: `Permanently remove a single flow from Langflow instance.

Purpose: Delete flows that are no longer needed, removing obsolete workflows, or cleaning up test/development flows. This operation is destructive and irreversible - deleted flows cannot be recovered unless previously backed up via download_flows.

Parameters:
- flow_id (required, UUID string): Unique identifier of flow to delete (from list_flows or get_flow)

Returns: Success object containing:
- success (boolean): true if deletion succeeded
- message (string): Confirmation message

Usage Examples:
1. Delete single flow: { flow_id: "550e8400-e29b-41d4-a716-446655440000" }
2. Remove test flow: { flow_id: "test-flow-uuid" }

Best Practices:
- Download flow backup with download_flows before deletion if you might need it later
- Verify flow_id is correct using get_flow before deleting to avoid mistakes
- Check if flow is used in production or referenced by other systems before deletion
- Document why flow was deleted for audit purposes
- For deleting multiple flows, use delete_flows (batch operation) instead
- Review flow contents one final time before permanent removal
- Consider archiving flows to dedicated folder instead of deleting
- Ensure no running jobs or active sessions using this flow

Common Errors:
- "Flow not found": flow_id doesn't exist or already deleted (verify with list_flows)
- "Invalid UUID format": flow_id must be valid UUID string
- "Cannot delete running flow": Flow has active execution (wait for completion or cancel)
- "flow_id is required": Must provide flow_id parameter
- "Unauthorized": API key lacks permission to delete this flow
- "Flow is referenced": Flow is used as component in other flows (remove references first)

Related Tools:
- download_flows: Backup flow before deletion for potential recovery
- list_flows: Find flow_id for flows to delete
- get_flow: Inspect flow before deletion to confirm it's the right one
- delete_flows: Delete multiple flows at once (more efficient for bulk operations)`,
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'The ID of the flow to delete'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_flows',
    description: 'Delete multiple flows at once. Pass array of flow IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of flow IDs to delete'
        }
      },
      required: ['flow_ids']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_components',
    description: 'List all available Langflow components. Returns component names grouped by category; set full to true for display names and descriptions.',
    inputSchema: {
      type: 'object',
      properties: {
        full: {
          type: 'boolean',
          description: 'Return every component with display name and description (default: false)'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'run_flow',
    description: `Execute a Langflow flow with inputs and retrieve execution results.

Purpose: Run a workflow and receive its outputs. Essential for testing flows, integrating workflows into applications, and automating tasks. Supports both synchronous execution and streaming for real-time responses from LLM-based flows.

Parameters:
- flow_id_or_name (required, string): Flow identifier (UUID) or flow name (case-sensitive)
- input_request (required, object): Execution configuration containing:
  - input_value (optional, string): Primary input data for the flow (e.g., user message, data to process)
  - output_component (optional, string): Specific output component to return
  - output_type (optional, string): Expected output format (e.g., "chat", "text", "json")
  - input_type (optional, string): Type of input being provided (e.g., "chat", "text", "json")
  - session_id (optional, string): Session ID for conversation continuity
  - tweaks (optional, object): Component-specific parameter overrides (key: component_id, value: parameter object)
- context (optional, object): Request context passed alongside the input request
- stream (optional, boolean, default: false): Streaming is currently rejected by this MCP client because streamed responses are not JSON serializable

Returns: RunResponse object containing:
- outputs (array): Flow execution results from output components
- session_id (string): Unique session identifier for conversation continuity
- Additional fields vary by flow configuration (message, data, artifacts)

Usage Examples:
1. Simple execution: { flow_id_or_name: "my-chatbot", input_request: { input_value: "Hello" } }
2. With output type: { flow_id_or_name: "data-processor", input_request: { input_value: "data", output_type: "json" } }
3. With context: { flow_id_or_name: "llm-chat", input_request: { input_value: "Explain AI" }, context: { tenant: "acme" } }
4. With tweaks: { flow_id_or_name: "flow-uuid", input_request: { input_value: "test", tweaks: { "component-id": { temperature: 0.7 } } } }

Best Practices:
- Use flow ID (UUID) for production; names may change or conflict
- Build flow first with build_flow to ensure it's valid before execution
- Leave stream false; this MCP client currently returns JSON tool responses only
- Cache session_id for multi-turn conversations to maintain context
- Set appropriate timeout values for long-running flows
- Test flows with various inputs before production deployment
- Use tweaks sparingly; prefer configuring flows in Langflow UI

Common Errors:
- "Flow not found": Verify flow_id_or_name exists using list_flows
- "Flow has not been built": Run build_flow before executing
- "Invalid input configuration": Ensure input_request matches flow's expected inputs
- "Component configuration error": Check tweaks object matches component IDs and parameter names
- "Execution timeout": Flow took too long; increase timeout or optimize flow
- "Missing required input": Flow expects input_value but none provided

Related Tools:
- build_flow: Compile flow before execution to validate structure
- get_flow: Inspect flow structure to understand required inputs
- get_build_status: Check build completion before running flow
- trigger_webhook: Alternative execution method via webhook endpoint
- list_flows: Find available flows to execute`,
    inputSchema: {
      type: 'object',
      properties: {
        flow_id_or_name: {
          type: 'string',
          description: 'Flow ID (UUID) or flow name'
        },
        input_request: {
          type: 'object',
          description: 'Input request configuration',
          properties: {
            input_value: {
              type: 'string',
              description: 'Input value for the flow'
            },
            output_component: {
              type: 'string',
              description: 'Specific output component to return'
            },
            output_type: {
              type: 'string',
              description: 'Expected output type'
            },
            input_type: {
              type: 'string',
              description: 'Type of input being provided'
            },
            session_id: {
              type: 'string',
              description: 'Session ID for conversation continuity'
            },
            tweaks: {
              type: 'object',
              description: 'Optional parameter tweaks'
            }
          }
        },
        context: {
          type: 'object',
          description: 'Request context passed alongside the input request'
        },
        stream: {
          type: 'boolean',
          description: 'Streaming is currently rejected by this MCP client'
        }
      },
      required: ['flow_id_or_name', 'input_request']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'trigger_webhook',
    description: 'Trigger a flow via webhook endpoint. Simplified API for webhook-based flow execution.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id_or_name: {
          type: 'string',
          description: 'Flow ID (UUID) or flow name'
        },
        input_request: {
          type: 'object',
          description: 'Simplified input request',
          properties: {
            input_value: {
              type: 'string',
              description: 'Input value for the flow'
            },
            tweaks: {
              type: 'object',
              description: 'Optional parameter tweaks'
            }
          }
        }
      },
      required: ['flow_id_or_name', 'input_request']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'upload_flow',
    description: 'Upload a flow from file data. Provide an object with name, content (stringified JSON), and optional type fields.',
    inputSchema: {
      type: 'object',
      properties: {
        file: {
          type: 'object',
          description: 'File object with fields: name (string), content (string, max 10MB), type (optional string)',
          properties: {
            name: {
              type: 'string',
              description: 'The filename of the flow export (e.g., flow.json)'
            },
            content: {
              type: 'string',
              description: 'The contents of the flow export as a JSON string'
            },
            type: {
              type: 'string',
              description: 'Optional MIME type of the file (e.g., application/json)'
            }
          },
          required: ['name', 'content']
        }
      },
      required: ['file']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'download_flows',
    description: 'Download flows as JSON export. Exports multiple flows for backup or transfer.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of flow IDs (UUIDs) to download'
        }
      },
      required: ['flow_ids']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_basic_examples',
    description: 'Get basic example flows. Returns names and descriptions of pre-built example flows; pass name and full: true for the content of one.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Exact name of one template (optional)'
        },
        full: {
          type: 'boolean',
          description: 'Return the full content (default: false). Combine it with name: all templates together are very large.'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_folders',
    description: `List all folders with pagination for organizing flows hierarchically.

Purpose: Retrieve folders from your Langflow instance to discover organizational structure and obtain folder IDs for flow organization. Essential for understanding project hierarchy, finding folders for flow placement, and managing workspace organization.

Parameters:
- page (optional, number, default: 1, min: 1): Page number for pagination
- size (optional, number, default: 50, max: 100): Number of folders per page

Returns: Array of FolderRead objects containing:
- id (UUID): Unique folder identifier (use as folder_id in create_flow or update_flow)
- name (string): Folder display name
- description (string): Folder purpose description
- parent_id (UUID): Parent folder ID if nested, null for root-level folders
- created_at, updated_at (ISO timestamps): Folder lifecycle timestamps

Usage Examples:
1. List all folders (default): {}
2. Paginate through folders: { page: 2, size: 25 }
3. Get first 10 folders: { page: 1, size: 10 }

Best Practices:
- Call this before create_flow to find appropriate folder_id for organization
- Use pagination for large folder collections to improve performance
- Cache folder IDs and names to reduce API calls
- Check parent_id to understand folder hierarchy and nesting structure
- Keep page size <= 50 for optimal response times
- Map folder IDs to names for user-friendly displays in UIs

Common Errors:
- "Page size cannot exceed 100": Reduce size parameter to 100 or less
- "Invalid page number": page must be >= 1
- Empty results: No folders exist (create folders with create_folder)
- Connection timeout: Reduce page size or check Langflow instance availability

Related Tools:
- create_folder: Create new folders after reviewing existing organization
- get_folder: Retrieve detailed information about specific folder
- create_flow: Use folder_id from this list to organize new flows
- update_folder: Modify folder properties found in this list
- list_flows: Filter flows by folder_id obtained from this list`,
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        size: {
          type: 'number',
          description: 'Number of items per page (default: 50, max: 100)'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'create_folder',
    description: `Create a new folder for organizing flows with optional nested hierarchy.

Purpose: Establish organizational structure in Langflow by creating folders to group related flows. Supports hierarchical organization through nested folders, enabling project-based or team-based flow management. Essential for maintaining organized workspace with many flows.

Parameters:
- name (required, string, max: 255 chars): Folder display name (should be descriptive and unique)
- description (optional, string): Purpose and contents description for documentation
- parent_id (optional, UUID string): Parent folder ID for creating nested subfolder hierarchy (use list_folders to find valid parent IDs)

Returns: FolderRead object containing:
- id (UUID): Newly created folder's unique identifier (use this as folder_id when creating/organizing flows)
- name (string): Folder display name
- description (string): Folder description
- parent_id (UUID): Parent folder ID if nested, null for root-level folder
- created_at, updated_at (ISO timestamps): Folder lifecycle timestamps

Usage Examples:
1. Create root folder: { name: "Production Flows" }
2. Folder with description: { name: "Customer Services", description: "Customer-facing automation workflows" }
3. Create nested subfolder: { name: "API Integrations", parent_id: "parent-folder-uuid" }
4. Project organization: { name: "Q1 2024 Project", description: "First quarter automation initiatives" }

Best Practices:
- Use descriptive, hierarchical names (e.g., "Marketing/Email Campaigns" structure via nesting)
- Add descriptions to document folder purpose and ownership
- Plan folder hierarchy before creation (root categories, then subcategories)
- Create folders before flows to enable immediate organization
- Use consistent naming conventions across team (e.g., "Team - Project - Category")
- Limit nesting depth to 2-3 levels for maintainability
- Cache created folder IDs for subsequent flow creation operations

Common Errors:
- "Folder name already exists": Choose unique name or create in different parent folder
- "Invalid parent folder ID": Ensure parent_id is valid UUID from list_folders
- "Parent folder not found": parent_id doesn't exist or was deleted
- "Name is required": Must provide name parameter
- "Maximum nesting depth exceeded": Too many nested levels (flatten hierarchy)
- "Circular reference detected": parent_id creates loop in folder structure

Related Tools:
- list_folders: Browse existing folders before creating new ones
- update_folder: Modify folder name, description, or move to different parent
- create_flow: Create flows organized within this folder using returned ID
- get_folder: Retrieve folder details after creation
- delete_folder: Remove folder when no longer needed`,
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Folder name (required)'
        },
        description: {
          type: 'string',
          description: 'Optional folder description'
        },
        parent_id: {
          type: 'string',
          description: 'Optional parent folder ID (UUID) for nested folders'
        }
      },
      required: ['name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'get_folder',
    description: 'Get details of a specific folder by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        folder_id: {
          type: 'string',
          description: 'Folder ID (UUID)'
        }
      },
      required: ['folder_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'update_folder',
    description: 'Update an existing folder. Can change name, description, or move to different parent.',
    inputSchema: {
      type: 'object',
      properties: {
        folder_id: {
          type: 'string',
          description: 'Folder ID (UUID) to update'
        },
        name: {
          type: 'string',
          description: 'New folder name'
        },
        description: {
          type: 'string',
          description: 'New folder description'
        },
        parent_id: {
          type: 'string',
          description: 'New parent folder ID (UUID)'
        }
      },
      required: ['folder_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_folder',
    description: 'Delete a folder by ID. Warning: This may affect flows in the folder.',
    inputSchema: {
      type: 'object',
      properties: {
        folder_id: {
          type: 'string',
          description: 'Folder ID (UUID) to delete'
        }
      },
      required: ['folder_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_projects',
    description: 'List all projects with optional pagination. Projects group related flows and resources.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        size: {
          type: 'number',
          description: 'Number of items per page (default: 50, max: 100)'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'create_project',
    description: 'Create a new project. Projects help organize and group related flows.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Project name (required)'
        },
        description: {
          type: 'string',
          description: 'Optional project description'
        }
      },
      required: ['name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'get_project',
    description: 'Get details of a specific project by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID (UUID)'
        }
      },
      required: ['project_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'update_project',
    description: 'Update an existing project. Can change name or description.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID (UUID) to update'
        },
        name: {
          type: 'string',
          description: 'New project name'
        },
        description: {
          type: 'string',
          description: 'New project description'
        }
      },
      required: ['project_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_project',
    description: 'Delete a project by ID. Warning: This may affect flows in the project.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID (UUID) to delete'
        }
      },
      required: ['project_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'upload_project',
    description: 'Upload a project from file data. Provide an object with name, content (stringified JSON), and optional type fields.',
    inputSchema: {
      type: 'object',
      properties: {
        file: {
          type: 'object',
          description: 'File object with fields: name (string), content (string, max 10MB), type (optional string)',
          properties: {
            name: {
              type: 'string',
              description: 'File name (e.g., project.json)'
            },
            content: {
              type: 'string',
              description: 'File content as stringified JSON'
            },
            type: {
              type: 'string',
              description: 'Optional MIME type (e.g., application/json)'
            }
          },
          required: ['name', 'content']
        }
      },
      required: ['file']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'download_project',
    description: 'Download a project as JSON export. Exports project for backup or transfer.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: {
          type: 'string',
          description: 'Project ID (UUID) to download'
        }
      },
      required: ['project_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_variables',
    description: 'List all global variables. Variables store reusable values across flows.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'create_variable',
    description: 'Create a new global variable. Variables can be referenced in multiple flows.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Variable name (required)'
        },
        value: {
          type: 'string',
          description: 'Variable value (required)'
        },
        type: {
          type: 'string',
          description: 'Optional variable type'
        },
        default_fields: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional default fields'
        }
      },
      required: ['name', 'value']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'update_variable',
    description: 'Update an existing variable. Can change name, value, or type.',
    inputSchema: {
      type: 'object',
      properties: {
        variable_id: {
          type: 'string',
          description: 'Variable ID (UUID) to update'
        },
        name: {
          type: 'string',
          description: 'New variable name'
        },
        value: {
          type: 'string',
          description: 'New variable value'
        },
        type: {
          type: 'string',
          description: 'New variable type'
        }
      },
      required: ['variable_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_variable',
    description: 'Delete a variable by ID. Warning: Flows using this variable may be affected.',
    inputSchema: {
      type: 'object',
      properties: {
        variable_id: {
          type: 'string',
          description: 'Variable ID (UUID) to delete'
        }
      },
      required: ['variable_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'build_flow',
    description: `Compile and validate a flow, returning job ID for asynchronous status monitoring.

Purpose: Build and validate a flow's component graph, ensuring all nodes are properly configured and connected. Essential prerequisite for flow execution - detects configuration errors, validates component parameters, and prepares the flow for running. Returns job_id for tracking build progress asynchronously.

Parameters:
- flow_id (required, UUID string): Flow identifier to build and validate
- inputs (optional, object): Input values to use during build validation (key: input_name, value: test_data)
- data (optional, object): Flow configuration override (use to build modified version without updating flow)
- files (optional, array of strings): File paths to include in build context
- stop_component_id (optional, string): Component ID where build should stop (useful for partial validation)
- start_component_id (optional, string): Component ID where build should start (skip earlier components)
- log_builds (optional, boolean, default: true): Enable detailed build logging for debugging
- flow_name (optional, string): Override flow name during build (doesn't affect saved flow)
- event_delivery (optional, string, default: "polling"): Delivery mode - "polling" (recommended), "streaming", or "direct"

Returns: BuildFlowResponse object containing:
- job_id (UUID): Unique build job identifier for status polling via get_build_status

Usage Examples:
1. Basic build: { flow_id: "550e8400-e29b-41d4-a716-446655440000" }
2. Build with logging: { flow_id: "flow-uuid", log_builds: true }
3. Build with test inputs: { flow_id: "flow-uuid", inputs: { "user_message": "test" } }
4. Partial build: { flow_id: "flow-uuid", start_component_id: "node-1", stop_component_id: "node-5" }
5. Streaming events: { flow_id: "flow-uuid", event_delivery: "streaming" }

Best Practices:
- Always build flow before first execution to catch configuration errors early
- Use polling event_delivery for reliable status tracking in production
- Enable log_builds during development for detailed error diagnostics
- Rebuild after any flow modifications (nodes, edges, parameters)
- Monitor build status with get_build_status using returned job_id
- Use partial builds (start/stop component) for faster validation of specific sections
- Validate inputs during build to ensure flow accepts expected data format
- Cache successful build status to avoid unnecessary rebuilds

Common Errors:
- "Flow not found": flow_id doesn't exist (verify with list_flows or get_flow)
- "Invalid flow configuration": Flow has disconnected nodes or missing required parameters
- "Component validation failed": Node configuration is invalid (check component settings in Langflow UI)
- "Missing required component parameters": Required fields not set on components
- "Build timeout": Complex flow took too long; simplify or optimize component chain
- "Invalid component ID": start_component_id or stop_component_id doesn't exist in flow
- "Circular dependency detected": Flow has loop in node connections

Related Tools:
- get_build_status: Poll build completion and retrieve validation results using job_id
- run_flow: Execute flow after successful build
- get_flow: Inspect flow structure before building
- cancel_build: Stop long-running build job
- update_flow: Fix configuration errors found during build`,
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to build'
        },
        inputs: {
          type: 'object',
          description: 'Optional input values for the flow'
        },
        data: {
          type: 'object',
          description: 'Optional flow data/configuration'
        },
        files: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional array of file paths'
        },
        stop_component_id: {
          type: 'string',
          description: 'Optional component ID to stop at'
        },
        start_component_id: {
          type: 'string',
          description: 'Optional component ID to start from'
        },
        log_builds: {
          type: 'boolean',
          description: 'Whether to log build process (default: true)'
        },
        flow_name: {
          type: 'string',
          description: 'Optional flow name override'
        },
        event_delivery: {
          type: 'string',
          description: 'Event delivery mode: "polling", "streaming", or "direct" (default: "polling")'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_build_status',
    description: 'Get build status and events for a specific build job. Use polling mode to check async build progress.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: {
          type: 'string',
          description: 'Build job ID returned from build_flow'
        },
        event_delivery: {
          type: 'string',
          description: 'Event delivery mode: "polling", "streaming", or "direct" (default: "polling")'
        }
      },
      required: ['job_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'cancel_build',
    description: 'Cancel a running build job. Stops the build process for the specified job.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: {
          type: 'string',
          description: 'Build job ID to cancel'
        }
      },
      required: ['job_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'build_public_flow',
    description: 'Build a public flow without authentication using Langflow 1.11.x public-build semantics.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Public flow ID (UUID)' },
        inputs: {
          type: ['object', 'null'],
          description: 'Optional single input request with components, input_value, session, and type'
        },
        files: { type: ['array', 'null'], items: { type: 'string' }, description: 'Optional flow-scoped file paths' },
        stop_component_id: { type: ['string', 'null'], description: 'Optional component to stop at' },
        start_component_id: { type: ['string', 'null'], description: 'Optional component to start from' },
        log_builds: { type: ['boolean', 'null'], description: 'Whether to log the public build' },
        flow_name: { type: ['string', 'null'], description: 'Optional flow name override' },
        event_delivery: { type: 'string', enum: ['polling', 'streaming', 'direct'], description: 'Build event delivery mode' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_public_build_events',
    description: 'Get events for a public flow build job, including streaming event payloads.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: { type: 'string', description: 'Public build job ID' },
        event_delivery: { type: 'string', enum: ['polling', 'streaming', 'direct'], description: 'Event delivery mode' }
      },
      required: ['job_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'cancel_public_build',
    description: 'Cancel a public flow build job.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: { type: 'string', description: 'Public build job ID' }
      },
      required: ['job_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_knowledge_bases',
    description: `List all knowledge bases for Retrieval-Augmented Generation (RAG) workflows.

Purpose: Discover available knowledge bases containing document collections for RAG applications. Essential for understanding what document repositories are available, finding knowledge bases for flow integration, and managing document-based AI applications.

Parameters: None

Returns: Array of KnowledgeBaseInfo objects containing:
- name (string): Knowledge base identifier/name (use this in get_knowledge_base or delete_knowledge_base)
- description (string): Purpose and contents description
- Additional metadata varies by knowledge base implementation (document count, vector store info, embedding model)

Usage Examples:
1. List all knowledge bases: {}

Best Practices:
- Call this before integrating knowledge bases into RAG flows to verify availability
- Use knowledge base names in Langflow's Vector Store or RAG components
- Document which flows use which knowledge bases for dependency tracking
- Monitor knowledge base list to identify unused repositories for cleanup
- Cache knowledge base names for flow configuration validation
- Verify knowledge base exists before flow execution to avoid runtime errors

Common Errors:
- Empty results: No knowledge bases configured (create knowledge bases in Langflow UI or via API)
- Connection timeout: Check Langflow instance availability and vector store connectivity
- "Knowledge base service unavailable": Vector store backend not configured or unreachable

Related Tools:
- get_knowledge_base: Retrieve detailed information about specific knowledge base
- delete_knowledge_base: Remove individual knowledge base when no longer needed
- bulk_delete_knowledge_bases: Clean up multiple knowledge bases at once
- create_flow: Build RAG flows using knowledge base names from this list`,
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_knowledge_base',
    description: 'Get detailed information about a specific knowledge base by name.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: {
          type: 'string',
          description: 'Knowledge base name/ID'
        }
      },
      required: ['kb_name']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_knowledge_base',
    description: 'Delete a specific knowledge base by name. Warning: This will permanently remove the knowledge base.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: {
          type: 'string',
          description: 'Knowledge base name/ID to delete'
        }
      },
      required: ['kb_name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'bulk_delete_knowledge_bases',
    description: 'Delete multiple knowledge bases at once. Useful for batch cleanup operations.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_names: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of knowledge base names to delete'
        }
      },
      required: ['kb_names']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'upload_file',
    description: 'Upload a file to a specific flow. Supports multipart/form-data for binary file uploads.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to upload file to'
        },
        file_content: {
          type: 'string',
          description: 'Base64 encoded file content'
        },
        file_name: {
          type: 'string',
          description: 'Name of the file to upload'
        }
      },
      required: ['flow_id', 'file_content', 'file_name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'download_file',
    description: 'Download a specific file from a flow. Returns file content as base64.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) containing the file'
        },
        file_name: {
          type: 'string',
          description: 'Name of the file to download'
        }
      },
      required: ['flow_id', 'file_name']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_files',
    description: 'List all files associated with a specific flow.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to list files from'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_file',
    description: 'Delete a specific file from a flow.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) containing the file'
        },
        file_name: {
          type: 'string',
          description: 'Name of the file to delete'
        }
      },
      required: ['flow_id', 'file_name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_file_image',
    description: 'Get an image file from a flow. Returns image content as base64.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) containing the image'
        },
        file_name: {
          type: 'string',
          description: 'Name of the image file to retrieve'
        }
      },
      required: ['flow_id', 'file_name']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_profile_pictures',
    description: 'List all available profile pictures.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_profile_picture',
    description: 'Get a specific profile picture by folder and file name.',
    inputSchema: {
      type: 'object',
      properties: {
        folder_name: {
          type: 'string',
          description: 'Folder name containing the profile picture'
        },
        file_name: {
          type: 'string',
          description: 'Name of the profile picture file'
        }
      },
      required: ['folder_name', 'file_name']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'validate_code',
    description: 'Validate Python code for custom components. Checks syntax and provides error/warning feedback.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Python code to validate'
        }
      },
      required: ['code']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'validate_prompt',
    description: 'Validate prompt template syntax. Checks for valid variable syntax and returns extracted variables.',
    inputSchema: {
      type: 'object',
      properties: {
        prompt: {
          type: 'string',
          description: 'Prompt template to validate'
        }
      },
      required: ['prompt']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'check_store',
    description: 'Check if the Langflow component store is enabled and accessible.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'check_store_api_key',
    description: 'Validate a store API key for accessing the Langflow component store.',
    inputSchema: {
      type: 'object',
      properties: {
        api_key: {
          type: 'string',
          description: 'Store API key to validate'
        }
      },
      required: ['api_key']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_store_components',
    description: 'Browse available components in the Langflow store. Supports pagination, filtering by tags, and search.',
    inputSchema: {
      type: 'object',
      properties: {
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1)'
        },
        limit: {
          type: 'number',
          description: 'Number of items per page (default: 50, max: 100)'
        },
        tags: {
          type: 'array',
          items: { type: 'string' },
          description: 'Filter by tags'
        },
        search: {
          type: 'string',
          description: 'Search query for component names/descriptions'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_store_component',
    description: 'Get detailed information about a specific store component.',
    inputSchema: {
      type: 'object',
      properties: {
        component_id: {
          type: 'string',
          description: 'Store component ID'
        }
      },
      required: ['component_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_store_tags',
    description: 'List all available component tags in the store.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_user_likes',
    description: 'Get components liked by the current user.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'run_flow_advanced',
    description: 'Advanced flow execution using Langflow 1.11.x input/output request arrays, tweaks, sessions, and streaming.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id_or_name: {
          type: 'string',
          description: 'Flow ID (UUID) or flow name to execute'
        },
        inputs: {
          type: ['array', 'null'],
          description: 'InputValueRequest array with optional components, input_value, session, and type'
        },
        outputs: {
          type: ['array', 'null'],
          items: { type: 'string' },
          description: 'Optional output component names or IDs'
        },
        tweaks: {
          type: ['object', 'null'],
          description: 'Component-specific parameter overrides'
        },
        session_id: {
          type: ['string', 'null'],
          description: 'Session ID for conversation continuity'
        },
        user_id: {
          type: 'string',
          description: 'User ID (UUID) for user-scoped execution'
        },
        stream: {
          type: 'boolean',
          description: 'Enable streaming mode (default: false)'
        }
      },
      required: ['flow_id_or_name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'run_flow_session',
    description: 'Execute a flow with session-based state management. Maintains conversation context across multiple calls using the same session ID.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id_or_name: {
          type: 'string',
          description: 'Flow ID (UUID) or flow name to execute'
        },
        input_value: {
          type: 'string',
          description: 'Input value for the flow'
        },
        input_type: {
          type: 'string',
          description: 'Type of input (e.g., "chat", "text")'
        },
        output_type: {
          type: 'string',
          description: 'Expected output type (e.g., "chat", "text", "json")'
        },
        output_component: {
          type: 'string',
          description: 'Specific output component to retrieve results from'
        },
        tweaks: {
          type: 'object',
          description: 'Component-specific parameter overrides'
        },
        session_id: {
          type: 'string',
          description: 'Session ID for conversation continuity (required)'
        },
        context: {
          type: 'object',
          description: 'Request context passed alongside the input request'
        },
        stream: {
          type: 'boolean',
          description: 'Streaming is currently rejected by this MCP client'
        }
      },
      required: ['flow_id_or_name', 'session_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'get_registration',
    description: 'Get current user registration status from Langflow. Returns whether the user is registered and their email if available.',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false
    }
  },
  {
    name: 'register_user',
    description: 'Register a new user with Langflow using their email address.',
    inputSchema: {
      type: 'object',
      properties: {
        email: {
          type: 'string',
          description: 'Email address to register'
        }
      },
      required: ['email']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: false
    }
  },
  {
    name: 'process_flow',
    description: 'Legacy process endpoint for backward compatibility. Processes a flow with inputs and optional tweaks.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to process'
        },
        inputs: {
          type: 'object',
          description: 'Input values for the flow'
        },
        tweaks: {
          type: 'object',
          description: 'Component-specific parameter overrides'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'predict_flow',
    description: 'Legacy predict endpoint for backward compatibility. Predicts flow output with inputs and optional tweaks.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to predict'
        },
        inputs: {
          type: 'object',
          description: 'Input values for the flow'
        },
        tweaks: {
          type: 'object',
          description: 'Component-specific parameter overrides'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'get_monitor_builds',
    description: 'Get build execution history for a specific flow. Retrieves vertex build map model containing build status and execution details. Essential for monitoring flow build history, debugging build failures, and tracking build performance over time.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          format: 'uuid',
          description: 'Flow ID (UUID) to retrieve build history for'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_monitor_messages',
    description: 'Query a window of chat messages filtered by flow, session, sender, or sender name. Langflow selects the newest 100 by default (maximum 200; limit 0 uses the default). Use offset to page into older history; order and order_by sort within the selected window.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Optional flow ID (UUID) to filter messages by flow'
        },
        session_id: {
          type: 'string',
          description: 'Optional session ID to filter messages by session'
        },
        sender: {
          type: 'string',
          description: 'Optional sender identifier to filter messages'
        },
        sender_name: {
          type: 'string',
          description: 'Optional sender name to filter messages'
        },
        order_by: {
          type: 'string',
          description: 'Optional field to order results by (default: timestamp)'
        },
        limit: { type: 'integer', minimum: 0, description: 'Window size; omitted or 0 uses 100, upstream clamps values above 200' },
        offset: { type: 'integer', minimum: 0, description: 'Messages to skip from newest history (default: 0)' },
        order: {
          type: 'string', enum: ['ASC', 'DESC'], description: 'Display order within the selected window (default: ASC)'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_monitor_message',
    description: 'Find a message by ID by scanning history in windows of 200 within the configured request timeout (default: 30 seconds). A timeout is reported if the lookup budget expires. For large histories, use get_monitor_messages with flow or session filters and offset paging.',
    inputSchema: {
      type: 'object',
      properties: {
        message_id: {
          type: 'string',
          format: 'uuid',
          description: 'Message ID (UUID) to retrieve'
        }
      },
      required: ['message_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_monitor_sessions',
    description: 'List the newest chat session IDs, optionally filtered by flow. Langflow returns 100 by default, at most 200; limit 0 uses the default. Sessions are ordered by latest message timestamp descending. Use offset to retrieve subsequent pages.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Optional flow ID (UUID) to filter sessions by flow'
        },
        limit: { type: 'integer', minimum: 0, description: 'Session limit; omitted or 0 uses 100, upstream clamps values above 200' },
        offset: { type: 'integer', minimum: 0, description: 'Sessions to skip from newest history (default: 0)' }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_monitor_session_messages',
    description: 'Get a window of messages for a session. Langflow selects the newest 100 by default (maximum 200; limit 0 uses the default), displayed in timestamp ASC order unless order is supplied. Use offset to page into older history.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: {
          type: 'string',
          description: 'Session ID to retrieve messages for'
        },
        limit: { type: 'integer', minimum: 0, description: 'Window size; omitted or 0 uses 100, upstream clamps values above 200' },
        offset: { type: 'integer', minimum: 0, description: 'Messages to skip from newest session history (default: 0)' },
        order: { type: 'string', enum: ['ASC', 'DESC'], description: 'Display order within the selected window (default: ASC)' }
      },
      required: ['session_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'migrate_monitor_session',
    description: 'Migrate messages from old session ID to new session ID. Updates all messages from the old session to belong to the new session, effectively merging or renaming sessions. Useful for session continuity, combining split sessions, or correcting session identifiers.',
    inputSchema: {
      type: 'object',
      properties: {
        old_session_id: {
          type: 'string',
          description: 'Original session ID to migrate from'
        },
        new_session_id: {
          type: 'string',
          description: 'Target session ID to migrate to'
        }
      },
      required: ['old_session_id', 'new_session_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_monitor_transactions',
    description: 'List transaction logs for a flow with pagination support. Retrieves detailed transaction history including execution logs, API calls, and system events. Essential for debugging flow execution, analyzing performance bottlenecks, and monitoring API usage patterns.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to retrieve transactions for'
        },
        page: {
          type: 'number',
          description: 'Page number for pagination (default: 1, min: 1)'
        },
        size: {
          type: 'number',
          description: 'Number of transactions per page (default: 50, max: 100)'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_monitor_builds',
    description: 'Delete build history for a specific flow. Removes all stored build execution records to clean up old data and free storage space. Use cautiously as this permanently removes build history that may be useful for debugging.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          format: 'uuid',
          description: 'Flow ID (UUID) to delete build history for'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'delete_monitor_messages',
    description: 'Delete multiple messages by their IDs. Batch deletion of message records for cleanup, privacy compliance, or storage management. Permanently removes messages from the system.',
    inputSchema: {
      type: 'object',
      properties: {
        message_ids: {
          type: 'array',
          items: { type: 'string' },
          description: 'Array of message IDs (UUIDs) to delete'
        }
      },
      required: ['message_ids']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'build_vertices',
    description: '⚠️ DEPRECATED: This endpoint is deprecated in Langflow API 1.6.4 and will be removed in a future version. Use "build_flow" tool instead with start_component_id/stop_component_id for partial builds.\n\nGet vertex build order for a flow. Retrieves the ordered list of vertex IDs representing the build execution sequence. Useful for understanding flow component dependencies, optimizing build performance, and debugging build order issues. Supports partial builds with start/stop component IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) to retrieve vertex build order for'
        },
        data: {
          type: 'object',
          description: 'Optional flow data override for build'
        },
        stop_component_id: {
          type: 'string',
          description: 'Optional component ID to stop build at'
        },
        start_component_id: {
          type: 'string',
          description: 'Optional component ID to start build from'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'stream_vertex_build',
    description: '⚠️ DEPRECATED: This endpoint is deprecated in Langflow API 1.6.4 and will be removed in a future version. Use "get_build_status" tool with event_delivery="streaming" to monitor build progress.\n\nStream real-time build events for a specific vertex. Provides live updates during vertex build process using server-sent events (SSE). Essential for monitoring long-running component builds, debugging build failures in real-time, and providing live build status to users.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) containing the vertex'
        },
        vertex_id: {
          type: 'string',
          description: 'Vertex ID to stream build events for'
        }
      },
      required: ['flow_id', 'vertex_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_version',
    description: 'Get Langflow API version information. Retrieves current API version number and related system information. Essential for compatibility checks, debugging version-specific issues, and ensuring client-server version alignment.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'list_users',
    description: 'List all users in the Langflow instance. Admin-only endpoint. Supports pagination with skip and limit parameters. Returns array of user objects with id, username, email, and other profile information.',
    inputSchema: {
      type: 'object',
      properties: {
        skip: {
          type: 'number',
          description: 'Number of users to skip (default: 0)'
        },
        limit: {
          type: 'number',
          description: 'Maximum number of users to return (default: 50, max: 100)'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_current_user',
    description: 'Get information about the currently authenticated user. Returns user profile including id, username, email, is_active, is_superuser status, and profile image.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'update_user',
    description: 'Update user profile information. Can modify username, password, or profile image. Returns updated user object.',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: {
          type: 'string',
          format: 'uuid',
          description: 'User ID (UUID) to update'
        },
        username: {
          type: 'string',
          description: 'New username'
        },
        password: {
          type: 'string',
          description: 'New password'
        },
        profile_image: {
          type: 'string',
          description: 'New profile image URL or path'
        }
      },
      required: ['user_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'reset_user_password',
    description: 'Unsupported with API-key authentication in Langflow 1.13. This tool returns interactive_login_required without sending the password. Sign in to Langflow interactively to change your password.',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: {
          type: 'string',
          format: 'uuid',
          description: 'User ID (UUID) to reset password for'
        },
        new_password: {
          type: 'string',
          description: 'New password (minimum 8 characters)'
        }
      },
      required: ['user_id', 'new_password']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'list_api_keys',
    description: 'List all API keys for the authenticated user. Returns array of API key objects with id, name, created_at, last_used_at, total_uses, and is_active status.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'create_api_key',
    description: 'Create a new API key with a specified name. Returns the created API key object including the key value (only shown once).',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Name/label for the API key'
        }
      },
      required: ['name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'delete_api_key',
    description: 'Delete a specific API key by ID. This action is permanent and cannot be undone. The API key will immediately stop working.',
    inputSchema: {
      type: 'object',
      properties: {
        api_key_id: {
          type: 'string',
          format: 'uuid',
          description: 'API key ID (UUID) to delete'
        }
      },
      required: ['api_key_id']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: true,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'create_custom_component',
    description: 'Create a new custom component with Python code. Requires component code, name, and optional description and return_type. Returns created component object.',
    inputSchema: {
      type: 'object',
      properties: {
        code: {
          type: 'string',
          description: 'Python code for the custom component'
        },
        name: {
          type: 'string',
          description: 'Component name'
        },
        description: {
          type: 'string',
          description: 'Optional component description'
        },
        return_type: {
          type: 'string',
          description: 'Optional return type specification'
        }
      },
      required: ['code', 'name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'login',
    description: 'Authenticate with username and password. Returns access token, optional refresh token, and token type. Use the access token in subsequent API requests.',
    inputSchema: {
      type: 'object',
      properties: {
        username: {
          type: 'string',
          description: 'Username for authentication'
        },
        password: {
          type: 'string',
          description: 'Password for authentication'
        }
      },
      required: ['username', 'password']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'auto_login',
    description: 'Automatically login with stored credentials or session. Returns access token if auto-login is configured and enabled.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'refresh_token',
    description: 'Refresh authentication token using refresh token. Returns new access token and optionally a new refresh token.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'logout',
    description: 'Logout and invalidate current authentication session. Clears authentication tokens and terminates the session.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_public_flow',
    description: 'Get a public flow by ID without authentication. Public flows can be accessed by anyone without API key or login credentials.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: {
          type: 'string',
          description: 'Flow ID (UUID) of the public flow'
        }
      },
      required: ['flow_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'batch_create_flows',
    description: 'Create multiple flows in a single batch operation. More efficient than creating flows individually. Accepts array of flow objects.',
    inputSchema: {
      type: 'object',
      properties: {
        flows: {
          type: 'array',
          description: 'Array of flow objects to create',
          items: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: 'Flow name'
              },
              description: {
                type: 'string',
                description: 'Optional flow description'
              },
              data: {
                type: 'object',
                description: 'Optional flow data/configuration'
              },
              folder_id: {
                type: 'string',
                description: 'Optional folder ID to organize the flow'
              }
            }
          }
        }
      },
      required: ['flows']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'get_task_status',
    description: '⚠️ DEPRECATED: This endpoint is deprecated in Langflow API 1.6.4 and will be removed in a future version. Use "get_build_status" tool with job_id instead of task_id.\n\nGet status of an asynchronous task by task ID. Returns task status (pending, running, completed, failed), result if completed, or error if failed.',
    inputSchema: {
      type: 'object',
      properties: {
        task_id: {
          type: 'string',
          description: 'Task ID to check status for'
        }
      },
      required: ['task_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'download_folder',
    description: 'Download entire folder as compressed archive. Returns archive file containing all flows and resources in the folder.',
    inputSchema: {
      type: 'object',
      properties: {
        folder_id: {
          type: 'string',
          description: 'Folder ID (UUID) to download'
        }
      },
      required: ['folder_id']
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'upload_folder',
    description: 'Upload folder from compressed archive. Provide base64-encoded file content and filename. Creates folder structure and imports all flows.',
    inputSchema: {
      type: 'object',
      properties: {
        file_content: {
          type: 'string',
          description: 'Base64-encoded archive file content'
        },
        file_name: {
          type: 'string',
          description: 'Archive filename'
        }
      },
      required: ['file_content', 'file_name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'list_starter_projects',
    description: 'List available starter project templates. Returns names and descriptions of templates for new Langflow projects; pass name and full: true for the content of one.',
    inputSchema: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: 'Exact name of one template (optional)'
        },
        full: {
          type: 'boolean',
          description: 'Return the full content (default: false). Combine it with name: all templates together are very large.'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'upload_knowledge_base',
    description: 'Ingest a file into an existing knowledge base for RAG. Provide knowledge base name, base64-encoded file content, and filename.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: {
          type: 'string',
          description: 'Knowledge base name/identifier'
        },
        file_content: {
          type: 'string',
          description: 'Base64-encoded file content'
        },
        file_name: {
          type: 'string',
          description: 'Name of the file being uploaded'
        }
      },
      required: ['kb_name', 'file_content', 'file_name']
    },
    annotations: {
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true
    }
  },
  {
    name: 'list_elevenlabs_voices',
    description: 'List available ElevenLabs text-to-speech voices. Returns array of voice objects with voice_id and name for use in voice synthesis flows.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'health_check',
    description: 'Check Langflow instance health status. Returns health status and system information. Use to verify the API is accessible and operational.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  {
    name: 'get_logs',
    description: 'Retrieve system logs. With stream: true, returns the log events received during a 5-second window instead of the stored logs.',
    inputSchema: {
      type: 'object',
      properties: {
        stream: {
          type: 'boolean',
          description: 'Read the live log event stream for 5 seconds (default: false)'
        }
      }
    },
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true
    }
  },
  // === Langflow 1.9.x tools ===
  {
    name: 'replace_flow',
    description: 'Replace an entire flow (PUT) with new content. Overwrites name, description, data, and folder for the given flow ID.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID) to replace' },
        name: { type: 'string', description: 'New flow name' },
        description: { type: 'string', description: 'Optional flow description' },
        data: { type: 'object', description: 'Optional flow data/configuration' },
        folder_id: { type: 'string', description: 'Optional folder ID (UUID)' }
      },
      required: ['flow_id', 'name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'expand_flows',
    description: 'Expand flows by resolving component references into full flow definitions. Pass the expansion request payload as the body object.',
    inputSchema: {
      type: 'object',
      properties: {
        body: { type: 'object', description: 'Flow expansion request payload' }
      },
      required: ['body']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_flow_events',
    description: 'Get the event stream/history for a flow. Optionally filter to events since a given cursor/timestamp.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        since: { type: 'number', description: 'Optional cursor: only events since this value' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_flow_event',
    description: 'Create a new event for a flow (e.g. deployment or lifecycle event).',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        type: { type: 'string', description: 'Event type' },
        summary: { type: 'string', description: 'Optional event summary' }
      },
      required: ['flow_id', 'type']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'list_flow_versions',
    description: 'List saved versions of a flow with optional pagination and deployment provider filter.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        limit: { type: 'number', description: 'Max number of versions to return' },
        offset: { type: 'number', description: 'Number of versions to skip' },
        deployment_provider_id: { type: 'string', description: 'Optional deployment provider filter' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_flow_version',
    description: 'Create a new saved version (snapshot) of a flow. Optionally provide a body with version metadata.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        body: { type: 'object', description: 'Optional version creation payload' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_flow_version',
    description: 'Get a specific saved version of a flow by version ID.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        version_id: { type: 'string', description: 'Version ID' }
      },
      required: ['flow_id', 'version_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_flow_version',
    description: 'Delete a specific saved version of a flow.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        version_id: { type: 'string', description: 'Version ID to delete' }
      },
      required: ['flow_id', 'version_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'activate_flow_version',
    description: 'Activate a specific saved version of a flow, making it the current version. Optionally save the current state as a draft first.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID (UUID)' },
        version_id: { type: 'string', description: 'Version ID to activate' },
        save_draft: { type: 'boolean', description: 'Save current state as draft before activating' }
      },
      required: ['flow_id', 'version_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'detect_variables',
    description: 'Detect global variables referenced by one or more flow versions.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_version_ids: { type: 'array', items: { type: 'string' }, description: 'Flow version IDs to scan' }
      },
      required: ['flow_version_ids']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'save_store_api_key',
    description: 'Save the Langflow Store API key for the current user so store operations are authenticated.',
    inputSchema: {
      type: 'object',
      properties: {
        api_key: { type: 'string', description: 'Langflow Store API key' }
      },
      required: ['api_key']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'update_custom_component',
    description: 'Update a custom component template field, recomputing the frontend node based on the provided code and field changes.',
    inputSchema: {
      type: 'object',
      properties: {
        code: { type: 'string', description: 'Custom component source code' },
        field: { type: 'string', description: 'Template field being updated' },
        template: { type: 'object', description: 'Current component template' },
        field_value: { type: ['string', 'number', 'boolean', 'object', 'array', 'null'], description: 'New value for the field (any JSON type)' },
        frontend_node: { type: 'object', description: 'Optional current frontend node definition' },
        tool_mode: { type: 'boolean', description: 'Optional tool-mode flag' }
      },
      required: ['code', 'field', 'template']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'create_store_component',
    description: 'Publish a new component to the Langflow Store.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Component name' },
        description: { type: 'string', description: 'Optional component description' },
        data: { type: 'object', description: 'Component data/definition' },
        tags: { type: 'array', items: { type: 'string' }, description: 'Optional tags' },
        is_component: { type: 'boolean', description: 'Whether this is a component (vs a flow)' },
        parent: { type: 'string', description: 'Optional parent component ID' },
        last_tested_version: { type: 'string', description: 'Optional last tested Langflow version' },
        private: { type: 'boolean', description: 'Whether the component is private' }
      },
      required: ['name', 'data']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'like_store_component',
    description: 'Like (or toggle like on) a Langflow Store component.',
    inputSchema: {
      type: 'object',
      properties: {
        component_id: { type: 'string', description: 'Store component ID' }
      },
      required: ['component_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'create_response',
    description: 'Create a response via the OpenAI-compatible /responses endpoint using a model and input.',
    inputSchema: {
      type: 'object',
      properties: {
        model: { type: 'string', description: 'Model identifier' },
        input: { type: 'string', description: 'Input text' },
        stream: { type: 'boolean', description: 'Stream the response' },
        background: { type: 'boolean', description: 'Run in background' },
        previous_response_id: { type: 'string', description: 'Optional previous response ID for chaining' },
        include: { type: 'array', items: { type: 'string' }, description: 'Optional include fields' },
        tools: { type: 'array', items: { type: 'object' }, description: 'Optional tool definitions' }
      },
      required: ['model', 'input']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_session',
    description: 'Get the current authenticated session information.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_user',
    description: 'Create a new Langflow user account.',
    inputSchema: {
      type: 'object',
      properties: {
        username: { type: 'string', description: 'Username' },
        password: { type: 'string', description: 'Password' },
        optins: { type: 'object', description: 'Optional opt-in preferences' }
      },
      required: ['username', 'password']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_webhook_events',
    description: 'Get webhook events for a flow by ID or name. Optionally filter by user ID.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id_or_name: { type: 'string', description: 'Flow ID (UUID) or name' },
        user_id: { type: 'string', description: 'Optional user ID filter' }
      },
      required: ['flow_id_or_name']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_health_check',
    description: 'Get the detailed health check report from the Langflow server root /health_check endpoint.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_files_v2',
    description: 'List user-scoped files via the /api/v2/files endpoint.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'upload_file_v2',
    description: 'Upload a user-scoped file via /api/v2/files. Provide base64 file content and filename; optionally append or mark ephemeral.',
    inputSchema: {
      type: 'object',
      properties: {
        file_content: { type: 'string', description: 'Base64 encoded file content' },
        file_name: { type: 'string', description: 'Name of the file to upload' },
        append: { type: 'boolean', description: 'Append to an existing file' },
        ephemeral: { type: 'boolean', description: 'Mark the file as ephemeral' }
      },
      required: ['file_content', 'file_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_file_v2',
    description: 'Get a user-scoped file by ID via /api/v2/files. Optionally return the file content.',
    inputSchema: {
      type: 'object',
      properties: {
        file_id: { type: 'string', description: 'File ID' },
        return_content: { type: 'boolean', description: 'Return file content in the response' }
      },
      required: ['file_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'rename_file_v2',
    description: 'Rename a user-scoped file via /api/v2/files.',
    inputSchema: {
      type: 'object',
      properties: {
        file_id: { type: 'string', description: 'File ID' },
        name: { type: 'string', description: 'New file name' }
      },
      required: ['file_id', 'name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_file_v2',
    description: 'Delete a user-scoped file by ID via /api/v2/files.',
    inputSchema: {
      type: 'object',
      properties: {
        file_id: { type: 'string', description: 'File ID to delete' }
      },
      required: ['file_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_all_files_v2',
    description: 'Delete ALL user-scoped files via /api/v2/files. This is irreversible.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'batch_download_files_v2',
    description: 'Batch download multiple user-scoped files via /api/v2/files by their IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        file_ids: { type: 'array', items: { type: 'string' }, description: 'File IDs to download' }
      },
      required: ['file_ids']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'batch_delete_files_v2',
    description: 'Batch delete multiple user-scoped files via /api/v2/files by their IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        file_ids: { type: 'array', items: { type: 'string' }, description: 'File IDs to delete' }
      },
      required: ['file_ids']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_knowledge_bases_detailed',
    description: 'List knowledge bases with detailed metadata (embedding config, chunk counts, etc.).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_knowledge_base',
    description: 'Create a new knowledge base with an embedding provider/model and optional column configuration.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Knowledge base name' },
        embedding_provider: { type: 'string', description: 'Embedding provider' },
        embedding_model: { type: 'string', description: 'Embedding model' },
        column_config: { type: 'array', items: { type: 'object' }, description: 'Optional column configuration' }
      },
      required: ['name', 'embedding_provider', 'embedding_model']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'preview_knowledge_base_chunks',
    description: 'Preview how a file would be chunked for knowledge base ingestion. Provide base64 file content, filename, and optional chunking params.',
    inputSchema: {
      type: 'object',
      properties: {
        file_content: { type: 'string', description: 'Base64 encoded file content' },
        file_name: { type: 'string', description: 'Name of the file' },
        params: { type: 'object', description: 'Optional chunking parameters' }
      },
      required: ['file_content', 'file_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'list_knowledge_base_chunks',
    description: 'List chunks stored in a knowledge base with optional pagination and search.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' },
        page: { type: 'number', description: 'Page number' },
        limit: { type: 'number', description: 'Chunks per page' },
        search: { type: 'string', description: 'Optional search query' }
      },
      required: ['kb_name']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'ingest_knowledge_base',
    description: 'Ingest a file into an existing knowledge base. Provide base64 file content, filename, and optional ingestion params.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' },
        file_content: { type: 'string', description: 'Base64 encoded file content' },
        file_name: { type: 'string', description: 'Name of the file' },
        params: { type: 'object', description: 'Optional ingestion parameters' }
      },
      required: ['kb_name', 'file_content', 'file_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'cancel_knowledge_base_ingest',
    description: 'Cancel an in-progress knowledge base ingestion job.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' }
      },
      required: ['kb_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'update_monitor_message',
    description: 'Update a stored monitor message (text, sender, session, files, or properties).',
    inputSchema: {
      type: 'object',
      properties: {
        message_id: { type: 'string', description: 'Message ID' },
        text: { type: 'string', description: 'Updated message text' },
        sender: { type: 'string', description: 'Updated sender' },
        sender_name: { type: 'string', description: 'Updated sender name' },
        session_id: { type: 'string', description: 'Updated session ID' },
        files: { type: 'array', items: { type: 'string' }, description: 'Updated file references' },
        properties: { type: 'object', description: 'Updated message properties' }
      },
      required: ['message_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'delete_monitor_session_messages',
    description: 'Delete all monitor messages for a given session.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID' }
      },
      required: ['session_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_monitor_sessions',
    description: 'Delete multiple monitor sessions by their IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        session_ids: { type: 'array', items: { type: 'string' }, description: 'Session IDs to delete' }
      },
      required: ['session_ids']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_shared_messages',
    description: 'Get a window of shared (playground) messages for a source flow, optionally filtered by session. Langflow selects the newest 100 by default (maximum 200; limit 0 uses the default). Use offset to page into older history; order and order_by sort within the selected window.',
    inputSchema: {
      type: 'object',
      properties: {
        source_flow_id: { type: 'string', description: 'Source flow ID' },
        session_id: { type: 'string', description: 'Optional session ID filter' },
        order_by: { type: 'string', description: 'Optional order-by field' },
        limit: { type: 'integer', minimum: 0, description: 'Window size; omitted or 0 uses 100, upstream clamps values above 200' },
        offset: { type: 'integer', minimum: 0, description: 'Messages to skip from newest history (default: 0)' },
        order: { type: 'string', enum: ['ASC', 'DESC'], description: 'Display order within the selected window (default: ASC)' }
      },
      required: ['source_flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_shared_sessions',
    description: 'List the newest shared session IDs for a source flow, ordered by latest message timestamp descending. Langflow returns 100 by default, at most 200; limit 0 uses the default. Use offset to retrieve subsequent pages.',
    inputSchema: {
      type: 'object',
      properties: {
        source_flow_id: { type: 'string', description: 'Source flow ID' },
        limit: { type: 'integer', minimum: 0, description: 'Session limit; omitted or 0 uses 100, upstream clamps values above 200' },
        offset: { type: 'integer', minimum: 0, description: 'Sessions to skip from newest history (default: 0)' }
      },
      required: ['source_flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'update_shared_message',
    description: 'Update a shared (playground) message for a source flow.',
    inputSchema: {
      type: 'object',
      properties: {
        message_id: { type: 'string', description: 'Message ID' },
        source_flow_id: { type: 'string', description: 'Source flow ID' },
        text: { type: 'string', description: 'Updated message text' },
        sender: { type: 'string', description: 'Updated sender' },
        sender_name: { type: 'string', description: 'Updated sender name' },
        session_id: { type: 'string', description: 'Updated session ID' },
        files: { type: 'array', items: { type: 'string' }, description: 'Updated file references' },
        properties: { type: 'object', description: 'Updated message properties' }
      },
      required: ['message_id', 'source_flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'migrate_shared_session',
    description: 'Migrate a shared session to a new session ID within a source flow.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Existing session ID' },
        new_session_id: { type: 'string', description: 'New session ID' },
        source_flow_id: { type: 'string', description: 'Source flow ID' }
      },
      required: ['session_id', 'new_session_id', 'source_flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'delete_shared_session',
    description: 'Delete a shared session within a source flow.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID to delete' },
        source_flow_id: { type: 'string', description: 'Source flow ID' }
      },
      required: ['session_id', 'source_flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_traces',
    description: 'List execution traces with optional filters (flow, session, status, query, time range) and pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Optional flow ID filter' },
        session_id: { type: 'string', description: 'Optional session ID filter' },
        status: { type: 'string', description: 'Optional status filter' },
        query: { type: 'string', description: 'Optional search query' },
        start_time: { type: 'string', description: 'Optional start time (ISO)' },
        end_time: { type: 'string', description: 'Optional end time (ISO)' },
        page: { type: 'number', description: 'Page number' },
        size: { type: 'number', description: 'Page size (max 100)' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_traces',
    description: 'Delete all traces associated with a flow.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_trace',
    description: 'Get a single execution trace by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        trace_id: { type: 'string', description: 'Trace ID' }
      },
      required: ['trace_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_trace',
    description: 'Delete a single execution trace by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        trace_id: { type: 'string', description: 'Trace ID to delete' }
      },
      required: ['trace_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_models',
    description: 'List available models with optional filters (provider, name, type, capabilities, search).',
    inputSchema: {
      type: 'object',
      properties: {
        provider: { type: 'string', description: 'Filter by provider' },
        model_name: { type: 'string', description: 'Filter by model name' },
        model_type: { type: 'string', description: 'Filter by model type' },
        include_unsupported: { type: 'boolean', description: 'Include unsupported models' },
        include_deprecated: { type: 'boolean', description: 'Include deprecated models' },
        tool_calling: { type: 'boolean', description: 'Filter to tool-calling models' },
        reasoning: { type: 'boolean', description: 'Filter to reasoning models' },
        search: { type: 'string', description: 'Search query' },
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_model_providers',
    description: 'List all known model providers.',
    inputSchema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_enabled_providers',
    description: 'List enabled model providers, optionally restricted to a given set of provider names.',
    inputSchema: {
      type: 'object',
      properties: {
        providers: { type: 'array', items: { type: 'string' }, description: 'Optional provider names to check' },
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_enabled_models',
    description: 'List enabled models, optionally restricted to a given set of model names.',
    inputSchema: {
      type: 'object',
      properties: {
        model_names: { type: 'array', items: { type: 'string' }, description: 'Optional model names to check' },
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'set_enabled_models',
    description: 'Enable or disable specific models by provider and model ID.',
    inputSchema: {
      type: 'object',
      properties: {
        models: {
          type: 'array',
          description: 'Array of model status updates',
          items: {
            type: 'object',
            properties: {
              provider: { type: 'string', description: 'Provider' },
              model_id: { type: 'string', description: 'Model ID' },
              enabled: { type: 'boolean', description: 'Enabled flag' }
            },
            required: ['provider', 'model_id', 'enabled']
          }
        }
      },
      required: ['models']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_default_model',
    description: 'Get the default model for a given model type.',
    inputSchema: {
      type: 'object',
      properties: {
        model_type: { type: 'string', description: 'Model type' }
      },
      required: ['model_type']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'set_default_model',
    description: 'Set the default model (provider + model name) for a given model type.',
    inputSchema: {
      type: 'object',
      properties: {
        provider: { type: 'string', description: 'Provider' },
        model_name: { type: 'string', description: 'Model name' },
        model_type: { type: 'string', description: 'Model type' }
      },
      required: ['provider', 'model_name', 'model_type']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'delete_default_model',
    description: 'Delete (clear) the default model for a given model type.',
    inputSchema: {
      type: 'object',
      properties: {
        model_type: { type: 'string', description: 'Model type' }
      },
      required: ['model_type']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_provider_variable_mapping',
    description: 'Get the mapping between model providers and their required global variables.',
    inputSchema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'validate_model_provider',
    description: 'Validate a model provider configuration with the provided variables (e.g. API keys).',
    inputSchema: {
      type: 'object',
      properties: {
        provider: { type: 'string', description: 'Provider to validate' },
        variables: { type: 'object', description: 'Provider variables (e.g. API keys)' }
      },
      required: ['provider', 'variables']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_language_model_options',
    description: 'Get available language (LLM) model options.',
    inputSchema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_embedding_model_options',
    description: 'Get available embedding model options.',
    inputSchema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'agentic_assist',
    description: 'Request agentic assistance for building or editing a flow component.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' },
        input_value: { type: ['string', 'null'], description: 'User input/instruction (server-configured limit)' },
        iterations_limit: { type: ['number', 'null'], description: 'Maximum assistant iterations (1-200)' },
        session_id: { type: ['string', 'null'], description: 'Optional session ID' },
        component_id: { type: ['string', 'null'], description: 'Optional target component ID' },
        field_name: { type: ['string', 'null'], description: 'Optional target field name' },
        model_name: { type: ['string', 'null'], description: 'Optional model name' },
        provider: { type: ['string', 'null'], description: 'Optional provider' },
        history_limit: { type: ['number', 'null'], description: 'Optional assistant history limit (0-100)' },
        max_retries: { type: ['number', 'null'], description: 'Optional max retries (1-5)' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'agentic_assist_stream',
    description: 'Request streaming agentic assistance for building or editing a flow component.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' },
        input_value: { type: ['string', 'null'], description: 'User input/instruction (server-configured limit)' },
        iterations_limit: { type: ['number', 'null'], description: 'Maximum assistant iterations (1-200)' },
        max_retries: { type: ['number', 'null'], description: 'Maximum retries (1-5)' },
        session_id: { type: ['string', 'null'], description: 'Optional session ID' },
        component_id: { type: ['string', 'null'], description: 'Optional target component ID' },
        field_name: { type: ['string', 'null'], description: 'Optional target field name' },
        model_name: { type: ['string', 'null'], description: 'Optional model name' },
        provider: { type: ['string', 'null'], description: 'Optional provider' },
        history_limit: { type: ['number', 'null'], description: 'Optional assistant history limit (0-100)' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'agentic_check_config',
    description: 'Check whether the agentic assistant is configured and available.',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'agentic_execute',
    description: 'Execute an agentic assistant flow by name with the given assist request fields.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_name: { type: 'string', description: 'Agentic flow name to execute' },
        flow_id: { type: 'string', description: 'Flow ID' },
        input_value: { type: ['string', 'null'], description: 'User input/instruction (server-configured limit)' },
        iterations_limit: { type: ['number', 'null'], description: 'Maximum assistant iterations (1-200)' },
        session_id: { type: ['string', 'null'], description: 'Optional session ID' },
        component_id: { type: ['string', 'null'], description: 'Optional target component ID' },
        field_name: { type: ['string', 'null'], description: 'Optional target field name' },
        model_name: { type: ['string', 'null'], description: 'Optional model name' },
        provider: { type: ['string', 'null'], description: 'Optional provider' },
        history_limit: { type: ['number', 'null'], description: 'Optional assistant history limit (0-100)' },
        max_retries: { type: ['number', 'null'], description: 'Optional max retries (1-5)' }
      },
      required: ['flow_name', 'flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_workflow_result',
    description: 'Get the result of a workflow run, optionally by job ID.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: { type: 'string', description: 'Optional workflow job ID' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'run_workflow',
    description: 'Run a Langflow v2 workflow with sync, stream, or background mode. A flow that waits for a human decision needs background mode; continue it with resume_workflow.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' },
        input_value: { type: 'string', description: 'Chat-style input value' },
        mode: { type: 'string', enum: ['sync', 'stream', 'background'], description: 'Execution mode' },
        stream_protocol: { type: 'string', description: 'Streaming protocol, for example langflow or agui' },
        expose_graph_state: {
          type: ['boolean', 'null'],
          description: 'For streaming runs, include per-node graph events. Omitted or null uses the protocol default: false for AG-UI and true for Langflow. Ignored in sync mode.'
        },
        data: { type: ['object', 'null'], description: 'Optional live-canvas flow data override' },
        files: { type: ['array', 'null'], items: { type: 'string' }, description: 'Pre-uploaded file paths' },
        globals: { type: 'object', description: 'Request-level global variables for sync mode; Langflow 1.14 rejects them in stream and background mode' },
        idempotency_key: { type: ['string', 'null'], description: 'Deduplication key for background submits' },
        output_ids: { type: ['array', 'null'], items: { type: 'string' }, description: 'Output component IDs for sync mode' },
        session_id: { type: ['string', 'null'], description: 'Optional session ID' },
        start_component_id: { type: ['string', 'null'], description: 'Optional partial-run start component' },
        stop_component_id: { type: ['string', 'null'], description: 'Optional partial-run stop component' },
        tweaks: { type: 'object', description: 'Per-component parameter overrides' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'stop_workflow',
    description: 'Stop a running workflow job by job ID.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: { type: 'string', description: 'Workflow job ID to stop' }
      },
      required: ['job_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'list_mcp_servers',
    description: 'List configured MCP servers. Optionally include action counts.',
    inputSchema: {
      type: 'object',
      properties: {
        action_count: { type: 'boolean', description: 'Include action counts per server' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_mcp_server',
    description: 'Get the configuration of a specific MCP server by name.',
    inputSchema: {
      type: 'object',
      properties: {
        server_name: { type: 'string', description: 'MCP server name' }
      },
      required: ['server_name']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_mcp_server',
    description: 'Create an MCP server configuration (stdio command or remote URL based).',
    inputSchema: {
      type: 'object',
      properties: {
        server_name: { type: 'string', description: 'MCP server name' },
        config: {
          type: 'object',
          description: 'MCP server config',
          properties: {
            command: { type: 'string', description: 'Command for stdio servers' },
            args: { type: 'array', items: { type: 'string' }, description: 'Command arguments' },
            env: { type: 'object', description: 'Environment variables' },
            url: { type: 'string', description: 'URL for remote servers' },
            headers: { type: 'object', description: 'HTTP headers for remote servers' }
          }
        }
      },
      required: ['server_name', 'config']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'update_mcp_server',
    description: 'Update an existing MCP server configuration by name.',
    inputSchema: {
      type: 'object',
      properties: {
        server_name: { type: 'string', description: 'MCP server name' },
        config: {
          type: 'object',
          description: 'MCP server config',
          properties: {
            command: { type: 'string', description: 'Command for stdio servers' },
            args: { type: 'array', items: { type: 'string' }, description: 'Command arguments' },
            env: { type: 'object', description: 'Environment variables' },
            url: { type: 'string', description: 'URL for remote servers' },
            headers: { type: 'object', description: 'HTTP headers for remote servers' }
          }
        }
      },
      required: ['server_name', 'config']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_mcp_server',
    description: 'Delete an MCP server configuration by name.',
    inputSchema: {
      type: 'object',
      properties: {
        server_name: { type: 'string', description: 'MCP server name to delete' }
      },
      required: ['server_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_mcp_project_config',
    description: 'Get the MCP configuration for a project. Optionally filter to only MCP-enabled flows.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: { type: 'string', description: 'Project ID (UUID)' },
        mcp_enabled: { type: 'boolean', description: 'Only return MCP-enabled flows' }
      },
      required: ['project_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'update_mcp_project_config',
    description: 'Update the MCP configuration (settings and auth settings) for a project.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: { type: 'string', description: 'Project ID (UUID)' },
        settings: { type: 'array', items: { type: 'object' }, description: 'Per-flow MCP settings' },
        auth_settings: { type: 'object', description: 'Optional auth settings' }
      },
      required: ['project_id', 'settings']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_mcp_project_installed',
    description: 'Get the installation status of a project as an MCP server across clients.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: { type: 'string', description: 'Project ID (UUID)' }
      },
      required: ['project_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'install_mcp_project',
    description: 'Install a project as an MCP server into a target client, optionally specifying transport.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: { type: 'string', description: 'Project ID (UUID)' },
        client: { type: 'string', description: 'Target client (e.g. cursor, claude)' },
        transport: { type: 'string', description: 'Optional transport' }
      },
      required: ['project_id', 'client']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_mcp_project_composer_url',
    description: 'Get the MCP Composer URL for a project.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: { type: 'string', description: 'Project ID (UUID)' }
      },
      required: ['project_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_authz_roles',
    description: 'List authorization roles. Optionally filter by system flag or name with pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        is_system: { type: 'boolean', description: 'Filter by system roles' },
        name: { type: 'string', description: 'Filter by role name' },
        limit: { type: 'number', description: 'Maximum number of results' },
        offset: { type: 'number', description: 'Result offset for pagination' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_authz_role',
    description: 'Get a single authorization role by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        role_id: { type: 'string', description: 'Role ID' }
      },
      required: ['role_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_authz_role',
    description: 'Create an authorization role with optional permissions and a parent role.',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Role name' },
        description: { type: 'string', description: 'Role description' },
        permissions: { type: 'array', items: { type: 'string' }, description: 'Permission identifiers' },
        parent_role_id: { type: 'string', description: 'Parent role ID for inheritance' }
      },
      required: ['name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'update_authz_role',
    description: 'Update an existing authorization role by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        role_id: { type: 'string', description: 'Role ID' },
        name: { type: 'string', description: 'Role name' },
        description: { type: 'string', description: 'Role description' },
        permissions: { type: 'array', items: { type: 'string' }, description: 'Permission identifiers' },
        parent_role_id: { type: 'string', description: 'Parent role ID for inheritance' }
      },
      required: ['role_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_authz_role',
    description: 'Delete an authorization role by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        role_id: { type: 'string', description: 'Role ID to delete' }
      },
      required: ['role_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_authz_role_assignments',
    description: 'List role assignments, optionally filtered by user, role, or domain.',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'Filter by user ID' },
        role_id: { type: 'string', description: 'Filter by role ID' },
        domain_type: { type: 'string', description: 'Filter by domain type' },
        domain_id: { type: 'string', description: 'Filter by domain ID' },
        limit: { type: 'number', description: 'Maximum number of results' },
        offset: { type: 'number', description: 'Result offset for pagination' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_authz_role_assignment',
    description: 'Assign a role to a user, optionally scoped to a domain.',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'User ID' },
        role_id: { type: 'string', description: 'Role ID' },
        domain_type: { type: 'string', description: 'Domain type: global, org, workspace, or project' },
        domain_id: { type: 'string', description: 'Domain ID for the scope' }
      },
      required: ['user_id', 'role_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'delete_authz_role_assignment',
    description: 'Delete a role assignment from a user by its assignment ID.',
    inputSchema: {
      type: 'object',
      properties: {
        assignment_id: { type: 'string', description: 'Role assignment ID to delete' }
      },
      required: ['assignment_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_authz_teams',
    description: 'List authorization teams, optionally filtered by search term or active flag.',
    inputSchema: {
      type: 'object',
      properties: {
        search: { type: 'string', description: 'Search term for team names' },
        is_active: { type: 'boolean', description: 'Filter by active teams' },
        limit: { type: 'number', description: 'Maximum number of results' },
        offset: { type: 'number', description: 'Result offset for pagination' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_authz_team',
    description: 'Get a single authorization team by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        team_id: { type: 'string', description: 'Team ID' }
      },
      required: ['team_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_authz_team',
    description: 'Create an authorization team within an administrative domain.',
    inputSchema: {
      type: 'object',
      properties: {
        team_name: { type: 'string', description: 'Team name' },
        adom_name: { type: 'string', description: 'Administrative domain name' },
        description: { type: 'string', description: 'Team description' },
        is_active: { type: 'boolean', description: 'Whether the team is active' }
      },
      required: ['team_name', 'adom_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'update_authz_team',
    description: 'Update an existing authorization team by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        team_id: { type: 'string', description: 'Team ID' },
        team_name: { type: 'string', description: 'Team name' },
        adom_name: { type: 'string', description: 'Administrative domain name' },
        description: { type: 'string', description: 'Team description' },
        is_active: { type: 'boolean', description: 'Whether the team is active' }
      },
      required: ['team_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_authz_team',
    description: 'Delete an authorization team by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        team_id: { type: 'string', description: 'Team ID to delete' }
      },
      required: ['team_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_authz_team_members',
    description: 'List members of an authorization team with pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        team_id: { type: 'string', description: 'Team ID' },
        limit: { type: 'number', description: 'Maximum number of results' },
        offset: { type: 'number', description: 'Result offset for pagination' }
      },
      required: ['team_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'add_authz_team_member',
    description: 'Add a user to an authorization team.',
    inputSchema: {
      type: 'object',
      properties: {
        team_id: { type: 'string', description: 'Team ID' },
        user_id: { type: 'string', description: 'User ID to add' },
        source: { type: 'string', enum: ['manual'], description: 'Manual membership only; directory-managed memberships cannot be created here' }
      },
      required: ['team_id', 'user_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'remove_authz_team_member',
    description: 'Remove a user from an authorization team.',
    inputSchema: {
      type: 'object',
      properties: {
        team_id: { type: 'string', description: 'Team ID' },
        user_id: { type: 'string', description: 'User ID to remove' }
      },
      required: ['team_id', 'user_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_authz_shares',
    description: 'List resource shares, optionally filtered by resource, target, or scope.',
    inputSchema: {
      type: 'object',
      properties: {
        resource_type: { type: 'string', description: 'Filter by resource type' },
        resource_id: { type: 'string', description: 'Filter by resource ID' },
        target_id: { type: 'string', description: 'Filter by target ID' },
        scope: { type: 'string', description: 'Filter by share scope' },
        limit: { type: 'number', description: 'Maximum number of results' },
        offset: { type: 'number', description: 'Result offset for pagination' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_authz_share',
    description: 'Get a single resource share by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        share_id: { type: 'string', description: 'Share ID' }
      },
      required: ['share_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_authz_share',
    description: 'Share a resource with a scope and optional target and permission level.',
    inputSchema: {
      type: 'object',
      properties: {
        resource_type: { type: 'string', description: 'Resource type: flow, deployment, project, knowledge_base, variable, or file' },
        resource_id: { type: 'string', description: 'Resource ID to share' },
        scope: { type: 'string', description: 'Share scope: private, team, user, or public' },
        target_id: { type: 'string', description: 'Target ID for the share' },
        permission_level: { type: 'string', description: 'Permission level: read, write, execute, or admin' }
      },
      required: ['resource_type', 'resource_id', 'scope']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'update_authz_share',
    description: 'Update the permission level of a resource share.',
    inputSchema: {
      type: 'object',
      properties: {
        share_id: { type: 'string', description: 'Share ID' },
        permission_level: { type: 'string', description: 'Permission level: read, write, execute, or admin' }
      },
      required: ['share_id', 'permission_level']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_authz_share',
    description: 'Delete a resource share by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        share_id: { type: 'string', description: 'Share ID to delete' }
      },
      required: ['share_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_authz_audit',
    description: 'Query the authorization audit log with filters and pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        user_id: { type: 'string', description: 'Filter by user ID' },
        actor_type: { type: 'string', enum: ['user', 'api_key', 'unknown', 'anonymous_public'], description: 'Filter by credential actor type; unknown also includes legacy rows without a type' },
        actor_id: { type: 'string', description: 'Filter by credential actor UUID' },
        resource_type: { type: 'string', description: 'Filter by resource type' },
        resource_id: { type: 'string', description: 'Filter by resource ID' },
        action: { type: 'string', description: 'Filter by audit action' },
        exclude_action: { type: 'array', items: { type: 'string' }, description: 'Exclude rows matching any of these action names' },
        result: { type: 'string', enum: ['allow', 'deny', 'owner_override', 'skip'], description: 'Filter by result outcome' },
        event: { type: 'array', items: { type: 'string' }, description: 'Include rows matching any of these details.event classes' },
        exclude_event: { type: 'array', items: { type: 'string' }, description: 'Exclude these details.event classes; legacy unclassified rows remain included' },
        since: { type: 'string', description: 'Start timestamp (ISO 8601)' },
        until: { type: 'string', description: 'End timestamp (ISO 8601)' },
        page: { type: 'number', description: 'Page number' },
        size: { type: 'number', description: 'Page size' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_my_permissions',
    description: 'Get the calling user effective permissions for a set of resources.',
    inputSchema: {
      type: 'object',
      properties: {
        resource_type: { type: 'string', description: 'Resource type: flow, deployment, project, knowledge_base, variable, file, or component' },
        resource_ids: { type: 'array', items: { type: 'string' }, description: 'Resource IDs to check' },
        actions: { type: 'array', items: { type: 'string' }, description: 'Specific actions to evaluate' },
        domain: { type: 'string', description: 'Domain scope for the check' }
      },
      required: ['resource_type', 'resource_ids']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'create_memory_base',
    description: 'Create a memory base for a flow (experimental, hidden in Langflow OpenAPI).',
    inputSchema: {
      type: 'object',
      properties: {
        name: { type: 'string', description: 'Memory base name' },
        flow_id: { type: 'string', description: 'Associated flow ID' },
        threshold: { type: 'number', description: 'Capture threshold' },
        auto_capture: { type: 'boolean', description: 'Automatically capture memories' },
        embedding_provider: { type: 'string', description: 'Embedding provider selected for the embedding model' },
        embedding_model: { type: 'string', description: 'Embedding model name' },
        preprocessing: { type: 'boolean', description: 'Enable preprocessing' },
        preproc_model: { type: 'string', description: 'Preprocessing model name' },
        preproc_instructions: { type: 'string', description: 'Preprocessing instructions' },
        preproc_kill_phrase: { type: 'string', description: 'Preprocessing kill phrase' }
      },
      required: ['name', 'flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'list_memory_bases',
    description: 'List memory bases, optionally filtered by flow with pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Filter by flow ID' },
        page: { type: 'number', description: 'Page number' },
        size: { type: 'number', description: 'Page size' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_memory_base',
    description: 'Get a single memory base by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_memory_base_sessions',
    description: 'List sessions stored in a memory base with pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' },
        page: { type: 'number', description: 'Page number' },
        size: { type: 'number', description: 'Page size' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_memory_base_messages',
    description: 'List messages stored in a memory base, optionally filtered by session.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' },
        session_id: { type: 'string', description: 'Filter by session ID' },
        page: { type: 'number', description: 'Page number' },
        size: { type: 'number', description: 'Page size' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'update_memory_base',
    description: 'Update an existing memory base by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' },
        name: { type: 'string', description: 'Memory base name' },
        threshold: { type: 'number', description: 'Capture threshold' },
        auto_capture: { type: 'boolean', description: 'Automatically capture memories' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'delete_memory_base',
    description: 'Delete a memory base and its stored memories by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID to delete' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'flush_memory_base',
    description: 'Flush a memory base session, persisting captured memories.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' },
        session_id: { type: 'string', description: 'Session ID to flush' }
      },
      required: ['memory_base_id', 'session_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'check_memory_base_mismatch',
    description: 'Check a memory base for configuration or embedding mismatches.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'regenerate_memory_base',
    description: 'Regenerate a memory base, rebuilding its stored memories.',
    inputSchema: {
      type: 'object',
      properties: {
        memory_base_id: { type: 'string', description: 'Memory base ID' }
      },
      required: ['memory_base_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'test_knowledge_base_connection',
    description: 'Test a connection to a knowledge base backend.',
    inputSchema: {
      type: 'object',
      properties: {
        backend_type: { type: 'string', description: 'Backend type to test' },
        backend_config: { type: 'object', description: 'Backend connection configuration' }
      },
      required: ['backend_type']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_knowledge_base_connectors',
    description: 'List available knowledge base ingestion connectors.',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'ingest_knowledge_base_folder',
    description: 'Ingest a local folder into a knowledge base with chunking options.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' },
        path: { type: 'string', description: 'Folder path to ingest' },
        recursive: { type: 'boolean', description: 'Recurse into subfolders' },
        extensions: { type: 'array', items: { type: 'string' }, description: 'File extensions to include' },
        max_file_size_bytes: { type: 'number', description: 'Maximum file size in bytes' },
        source_name: { type: 'string', description: 'Source name label' },
        chunk_size: { type: 'number', description: 'Chunk size' },
        chunk_overlap: { type: 'number', description: 'Chunk overlap' },
        separator: { type: 'string', description: 'Chunk separator' },
        metadata: { type: 'object', description: 'Metadata applied to all files' },
        per_file_metadata: { type: 'object', description: 'Per-file metadata overrides' }
      },
      required: ['kb_name', 'path']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'ingest_knowledge_base_connector',
    description: 'Ingest content into a knowledge base from a configured connector source.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' },
        source_type: { type: 'string', description: 'Connector source type' },
        source_config: { type: 'object', description: 'Connector source configuration' },
        source_name: { type: 'string', description: 'Source name label' },
        chunk_size: { type: 'number', description: 'Chunk size' },
        chunk_overlap: { type: 'number', description: 'Chunk overlap' },
        separator: { type: 'string', description: 'Chunk separator' }
      },
      required: ['kb_name', 'source_type']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_knowledge_base_metadata_keys',
    description: 'Get the available metadata keys for a knowledge base.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' }
      },
      required: ['kb_name']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_knowledge_base_runs',
    description: 'List ingestion runs for a knowledge base with pagination.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' },
        page: { type: 'number', description: 'Page number' },
        limit: { type: 'number', description: 'Maximum number of results' }
      },
      required: ['kb_name']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_knowledge_base_run',
    description: 'Get a single knowledge base ingestion run by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        kb_name: { type: 'string', description: 'Knowledge base name' },
        run_id: { type: 'string', description: 'Ingestion run ID' }
      },
      required: ['kb_name', 'run_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'reload_extension_bundle',
    description: 'Reload an extension bundle (requires LANGFLOW_ENABLE_EXTENSION_RELOAD on the server).',
    inputSchema: {
      type: 'object',
      properties: {
        extension_id: { type: 'string', description: 'Extension ID' },
        bundle_name: { type: 'string', description: 'Bundle name to reload' }
      },
      required: ['extension_id', 'bundle_name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_extension_events',
    description: 'Get extension events for the current user, optionally since a UTC epoch cursor.',
    inputSchema: {
      type: 'object',
      properties: {
        since: { type: 'number', description: 'UTC epoch timestamp; return events after this cursor' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_agentic_file',
    description: 'Get an agentic workspace file, optionally as a downloadable payload.',
    inputSchema: {
      type: 'object',
      properties: {
        path: { type: 'string', description: 'File path' },
        download: { type: 'boolean', description: 'Return the file content for download' }
      },
      required: ['path']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'reset_agentic_session',
    description: 'Reset an agentic session, optionally targeting a specific session ID.',
    inputSchema: {
      type: 'object',
      properties: {
        session_id: { type: 'string', description: 'Session ID to reset' }
      }
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'get_flow_note_translations',
    description: 'Get localized note translations for a flow by ID.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_job_queue_metrics',
    description: 'Get job queue metrics (superuser-only).',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  // --- A2A Protocol (Langflow 1.11.x) ---
  {
    name: 'list_a2a_agents',
    description: 'List available A2A (Agent-to-Agent) agents (Langflow 1.11.x). Requires server-side A2A enablement (LANGFLOW_A2A_ENABLED).',
    inputSchema: {
      type: 'object',
      properties: {}
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_a2a_agent_card',
    description: 'Get the A2A agent card (.well-known/agent-card.json) for a flow (Langflow 1.11.x). Requires server-side A2A enablement.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'invoke_a2a_jsonrpc',
    description: 'Invoke a flow via the A2A JSON-RPC endpoint (Langflow 1.11.x). The JSON-RPC envelope is a passthrough; validation lives server-side.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' },
        jsonrpc: { type: 'string', description: 'JSON-RPC version (e.g. "2.0")' },
        method: { type: 'string', description: 'JSON-RPC method name' },
        params: { type: ['object', 'array'], description: 'JSON-RPC params (object or positional array)' },
        id: { type: ['string', 'number'], description: 'JSON-RPC request ID' }
      },
      required: ['flow_id', 'method']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  // --- Workflows V2 HITL & Public (Langflow 1.11.x) ---
  {
    name: 'list_pending_workflows',
    description: 'List pending human-in-the-loop requests for a required flow ID (Langflow 1.11.x).',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID to list pending HITL requests for' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_workflow_events',
    description: 'Re-attach to a workflow job event stream by job ID (Langflow 1.11.x). Streaming is not incrementally surfaced; the initial payload is returned.',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: { type: 'string', description: 'Workflow job ID' }
      },
      required: ['job_id']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'resume_workflow',
    description: 'Resume a paused human-in-the-loop workflow with the pending request ID and optional decision (Langflow 1.11.x).',
    inputSchema: {
      type: 'object',
      properties: {
        job_id: { type: 'string', description: 'Workflow job ID' },
        request_id: { type: 'string', description: 'Pending HITL request ID' },
        decision: { type: ['object', 'null'], description: 'Optional HITL decision payload' }
      },
      required: ['job_id', 'request_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'run_public_workflow',
    description: 'Run a public (unauthenticated-eligible) workflow (Langflow 1.11.x). Stream-only execution; streaming is not incrementally surfaced.',
    inputSchema: {
      type: 'object',
      properties: {
        flow_id: { type: 'string', description: 'Flow ID' },
        input_value: { type: 'string', description: 'Chat-style input value (max 65536 characters)' },
        mode: { type: 'string', enum: ['stream'], description: 'Always stream for public execution' },
        stream_protocol: { type: 'string', description: 'Streaming protocol, for example langflow or agui' },
        files: { type: ['array', 'null'], items: { type: 'string' }, description: 'Flow-scoped pre-uploaded file paths' },
        session_id: { type: ['string', 'null'], description: 'Optional caller session (max 256 characters)' },
        start_component_id: { type: ['string', 'null'], description: 'Optional partial-run start component' },
        stop_component_id: { type: ['string', 'null'], description: 'Optional partial-run stop component' }
      },
      required: ['flow_id']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: true }
  },
  // --- Langflow 1.12.x ---
  {
    name: 'get_healthz',
    description: 'Get the Langflow Kubernetes-style readiness report from /healthz (Langflow 1.12.x).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_model_provider_descriptors',
    description: 'List policy-visible model providers with stable IDs and display names (Langflow 1.12.x).',
    inputSchema: {
      type: 'object',
      properties: {
        purpose: { type: 'string', enum: ['use', 'configure'], description: 'Optional provider visibility purpose' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_model_provider_policy',
    description: 'Read the install-wide approved model-provider policy (superuser-only Langflow 1.12.x API).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'replace_model_provider_policy',
    description: 'Replace the install-wide approved model-provider policy (superuser-only Langflow 1.12.x API).',
    inputSchema: {
      type: 'object',
      properties: {
        approved_provider_ids: { type: 'array', items: { type: 'string' }, description: 'Complete approved provider ID set' }
      },
      required: ['approved_provider_ids']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_catalog_component_policy',
    description: 'Read the global blocked-component catalog policy (superuser-only Langflow 1.12.x API).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'replace_catalog_component_policy',
    description: 'Replace the global blocked-component catalog policy (superuser-only Langflow 1.12.x API).',
    inputSchema: {
      type: 'object',
      properties: { blocked: { type: 'array', items: { type: 'string' }, description: 'Complete blocked component key set' } },
      required: ['blocked']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_catalog_template_policy',
    description: 'Read the global blocked-template catalog policy (superuser-only Langflow 1.12.x API).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'replace_catalog_template_policy',
    description: 'Replace the global blocked-template catalog policy (superuser-only Langflow 1.12.x API).',
    inputSchema: {
      type: 'object',
      properties: { blocked: { type: 'array', items: { type: 'string' }, description: 'Complete blocked template key set' } },
      required: ['blocked']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_catalog_policy_usage',
    description: 'Count flows using each catalog component (superuser-only Langflow 1.12.x API).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_catalog_policy_usage_flows',
    description: 'List flows affected by blocking a catalog component key (superuser-only Langflow 1.12.x API).',
    inputSchema: {
      type: 'object',
      properties: {
        component: { type: 'string', description: 'Component key to look up' },
        limit: { type: 'number', description: 'Maximum number of flows, 1-500' }
      },
      required: ['component']
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'get_policy_bundle',
    description: 'Read the atomic provider-and-catalog policy bundle (superuser-only Langflow 1.12.x API).',
    inputSchema: { type: 'object', properties: {} },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'replace_policy_bundle',
    description: 'Atomically replace the complete provider, catalog, model and integration policy bundle using an expected revision (Langflow 1.13+). Read the current bundle and supply every list; empty lists explicitly clear that policy. Only approved_trigger_kinds may be omitted, which keeps its current value.',
    inputSchema: {
      type: 'object',
      properties: {
        expected_revision: { type: 'number', description: 'Revision read before the replacement' },
        approved_provider_ids: { type: 'array', items: { type: 'string' } },
        blocked_component_keys: { type: 'array', items: { type: 'string' } },
        blocked_template_keys: { type: 'array', items: { type: 'string' } },
        blocked_model_keys: { type: 'array', items: { type: 'string' } },
        approved_integration_provider_ids: { type: 'array', items: { type: 'string' } },
        blocked_integration_action_keys: { type: 'array', items: { type: 'string' }, description: 'Action policy keys from loaded integration capabilities, in integrations.<provider_id>.<action> format' },
        approved_trigger_kinds: { type: ['array', 'null'], items: { type: 'string' }, description: 'Trigger kinds that may run, for example schedule or inbound_webhook (Langflow 1.14+). Omit it to keep the current value; null allows every kind and [] blocks all.' },
        reason: { type: ['string', 'null'], description: 'Optional change reason, max 1024 characters' }
      },
      required: ['expected_revision', 'approved_provider_ids', 'blocked_component_keys', 'blocked_template_keys',
        'blocked_model_keys', 'approved_integration_provider_ids', 'blocked_integration_action_keys']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'list_policy_bundle_history',
    description: 'List historical policy bundle revisions (superuser-only Langflow 1.12.x API).',
    inputSchema: {
      type: 'object',
      properties: {
        limit: { type: 'number', description: 'Number of revisions, 1-200' },
        before_revision: { type: ['number', 'null'], description: 'Return revisions before this number' }
      }
    },
    annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'rollback_policy_bundle',
    description: 'Roll back the policy bundle to a prior revision with optimistic concurrency protection (Langflow 1.12.x).',
    inputSchema: {
      type: 'object',
      properties: {
        revision: { type: 'number', description: 'Target revision' },
        expected_revision: { type: 'number', description: 'Current revision required for the rollback' },
        reason: { type: ['string', 'null'], description: 'Optional rollback reason, max 1024 characters' }
      },
      required: ['revision', 'expected_revision']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true }
  },
  {
    name: 'upsert_project',
    description: 'Create or update a project at a caller-supplied ID using Langflow 1.12.x PUT upsert semantics.',
    inputSchema: {
      type: 'object',
      properties: {
        project_id: { type: 'string', description: 'Project UUID' },
        name: { type: 'string', description: 'Project name' },
        description: { type: ['string', 'null'], description: 'Project description' },
        auth_settings: { type: ['object', 'null'], description: 'Project authentication settings' },
        components_list: { type: ['array', 'null'], items: { type: 'string' } },
        flows_list: { type: ['array', 'null'], items: { type: 'string' } }
      },
      required: ['project_id', 'name']
    },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true }
  },
  {
    name: 'agentic_assist_run',
    description: 'Run the Langflow agentic assistant headlessly and persist its flow changes (Langflow 1.12.x SSE API).',
    inputSchema: {
      type: 'object',
      properties: {
        instruction: { type: 'string', description: 'Assistant instruction' },
        flow_id: { type: ['string', 'null'], description: 'Optional existing flow ID' },
        provider: { type: ['string', 'null'], description: 'Optional model provider' },
        model_name: { type: ['string', 'null'], description: 'Optional model name' },
        session_id: { type: ['string', 'null'], description: 'Optional assistant session ID' }
      },
      required: ['instruction']
    },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: true }
  }
];

export function getAvailableTools(): ToolDefinition[] {
  const deprecated = ['build_vertices', 'stream_vertex_build', 'get_task_status'];
  return process.env.ENABLE_DEPRECATED_TOOLS === 'false'
    ? langflowMCPTools.filter(tool => !deprecated.includes(tool.name)) : langflowMCPTools;
}
