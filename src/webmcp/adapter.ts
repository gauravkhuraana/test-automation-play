// The only file that talks to the browser's WebMCP API.
//
// WebMCP lets a page offer named tools to AI agents. The API is experimental and
// has been renamed several times, so all version differences are handled here:
//   - window.toolManager      newest spec draft (December 2026)
//   - document.modelContext   what Chrome ships behind a flag / origin trial
// In browsers with neither, registering a tool does nothing.

export interface ToolProperty {
  type: 'string'
  description: string
  enum?: string[]
}

export interface ToolInputSchema {
  type: 'object'
  properties: Record<string, ToolProperty>
  required?: string[]
  additionalProperties: false
}

export type ToolInput = Record<string, string | undefined>

/** Tools return failures as data, so an agent can read the reason and correct itself. */
export type ToolResult = { ok: true; [key: string]: unknown } | { ok: false; error: string }

export interface WebMcpTool {
  name: string
  title: string
  description: string
  inputSchema: ToolInputSchema
  /** True when the tool only reads and never changes the page. */
  readOnly: boolean
  execute: (input: ToolInput) => ToolResult | Promise<ToolResult>
}

type Execute = (input: unknown) => Promise<ToolResult>

interface ToolManagerLike {
  waitForToolsUntil?(promise: Promise<unknown>): void
  registerTool(tool: object): Promise<void> | void
}

interface ModelContextLike {
  registerTool(tool: object, options: { signal: AbortSignal }): Promise<void> | void
}

const getToolManager = () => (window as { toolManager?: ToolManagerLike }).toolManager
const getModelContext = () => (document as { modelContext?: ModelContextLike }).modelContext

export const isWebMcpAvailable = () => !!(getToolManager() ?? getModelContext())

/** Tells agents that tools are still being registered. Only the newest spec draft has this. */
export function announcePendingTools(registrations: Promise<unknown>) {
  try {
    getToolManager()?.waitForToolsUntil?.(registrations)
  } catch (error) {
    console.warn('WebMCP: could not announce pending tools', error)
  }
}

/** The browser does not check inputs against the schema, so do it here. Returns an error or null. */
export function validateInput(schema: ToolInputSchema, input: unknown): string | null {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) return 'Input must be an object.'
  const values = input as Record<string, unknown>

  for (const name of schema.required ?? []) {
    if (values[name] === undefined) return `Missing required input "${name}".`
  }
  for (const [name, value] of Object.entries(values)) {
    if (!Object.keys(schema.properties).includes(name)) return `Unknown input "${name}".`
    if (value === undefined) continue
    const property = schema.properties[name]
    if (typeof value !== property.type) return `Input "${name}" must be a ${property.type}.`
    if (property.enum && !property.enum.includes(value as string)) {
      return `Input "${name}" must be one of: ${property.enum.join(', ')}.`
    }
  }
  return null
}

/** Registers a tool until `signal` is aborted. Never throws, so WebMCP can't break the page. */
export async function registerTool(tool: WebMcpTool, signal: AbortSignal): Promise<void> {
  const { name, title, description, inputSchema, readOnly } = tool

  const execute: Execute = async input => {
    const error = validateInput(inputSchema, input ?? {})
    if (error) return { ok: false, error }
    return tool.execute((input ?? {}) as ToolInput)
  }

  const toolManager = getToolManager()
  const modelContext = getModelContext()

  try {
    if (toolManager) {
      await toolManager.registerTool({
        name,
        naturalLanguageProperties: {
          title,
          description,
          inputSchema,
          outputSchema: { type: 'object', properties: { ok: { type: 'boolean' } }, required: ['ok'] },
          annotations: { effectHint: readOnly ? 'none' : 'modifies' },
        },
        execute,
        signal,
      })
    } else if (modelContext) {
      await modelContext.registerTool(
        { name, title, description, inputSchema, annotations: { readOnlyHint: readOnly }, execute },
        { signal },
      )
    }
  } catch (error) {
    if (!signal.aborted) console.warn(`WebMCP: could not register "${name}"`, error)
  }
}
