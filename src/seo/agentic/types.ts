export type WebMcpSchemaPropertyType =
  | 'string'
  | 'number'
  | 'integer'
  | 'boolean'
  | 'array'
  | 'object'

export interface WebMcpJsonSchemaProperty {
  type: WebMcpSchemaPropertyType
  description?: string
  enum?: readonly string[]
  format?: 'email' | 'uri' | 'date' | 'date-time'
  minLength?: number
  maxLength?: number
  items?: WebMcpJsonSchemaProperty
}

export interface WebMcpJsonSchema {
  type: 'object'
  properties: Record<string, WebMcpJsonSchemaProperty>
  required?: readonly string[]
  additionalProperties?: boolean
}

export interface WebMcpToolAnnotations {
  readOnlyHint?: boolean
  destructiveHint?: boolean
  idempotentHint?: boolean
}

export interface WebMcpToolContext {
  requestUserInteraction?: (callback: () => Promise<unknown>) => Promise<unknown>
}

export interface WebMcpToolExecutionResult {
  content: Array<{
    type: 'text'
    text: string
  }>
  structuredContent?: unknown
  isError?: boolean
}

export interface WebMcpToolDefinition<
  TInput extends Record<string, unknown> = Record<string, unknown>,
> {
  name: string
  title?: string
  description: string
  inputSchema: WebMcpJsonSchema
  annotations?: WebMcpToolAnnotations
  validate?: (input: TInput) => string | null
  execute: (
    input: TInput,
    client?: WebMcpToolContext,
  ) => Promise<unknown> | unknown
}

export interface WebMcpRegistrationOptions {
  signal?: AbortSignal
}

export interface NativeModelContext {
  registerTool: (
    tool: {
      name: string
      title?: string
      description: string
      inputSchema: WebMcpJsonSchema
      annotations?: WebMcpToolAnnotations
      execute: (
        input: Record<string, unknown>,
        client?: WebMcpToolContext,
      ) => Promise<unknown>
    },
    options?: WebMcpRegistrationOptions,
  ) => Promise<void> | void
  unregisterTool?: (name: string) => Promise<void> | void
  waitForToolsUntil?: (promise: Promise<unknown>) => void
}

export type WebMcpApiSurface = 'document' | 'navigator' | 'none'

export interface WebMcpCapability {
  supported: boolean
  surface: WebMcpApiSurface
  supportsAbortSignal: boolean
  supportsWaitForToolsUntil: boolean
  supportsUnregisterTool: boolean
}

export type AgenticCheckStatus = 'pass' | 'fail' | 'warning' | 'unsupported'

export interface AgenticValidationResult {
  name: string
  category:
    | 'webmcp'
    | 'discoverability'
    | 'accessibility'
    | 'layout-stability'
    | 'structured-data'
  status: AgenticCheckStatus
  description: string
  recommendedFix: string | null
  details?: Record<string, unknown>
}

export interface AgenticValidationReport {
  timestamp: string
  environment: 'browser' | 'ssr'
  officialLighthouseDisclaimer: string
  summary: {
    total: number
    pass: number
    fail: number
    warning: number
    unsupported: number
  }
  results: AgenticValidationResult[]
}

export interface DeclarativeFormAttributes {
  toolname: string
  tooldescription: string
  toolautosubmit?: boolean | ''
}

export interface DeclarativeParamAttributes {
  toolparamdescription: string
}

declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string
    tooldescription?: string
    toolautosubmit?: boolean | ''
  }

  interface InputHTMLAttributes<T> {
    toolparamdescription?: string
  }

  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string
  }

  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string
  }
}
