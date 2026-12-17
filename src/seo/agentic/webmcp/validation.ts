import type { WebMcpJsonSchema, WebMcpToolDefinition } from '../types'

const TOOL_NAME_PATTERN = /^[a-z][a-z0-9_.-]{1,63}$/

export function validateToolDefinition(
  tool: WebMcpToolDefinition<Record<string, unknown>>,
): string[] {
  const errors: string[] = []

  if (!tool.name || !TOOL_NAME_PATTERN.test(tool.name)) {
    errors.push(
      `Tool name "${tool.name}" must match ${TOOL_NAME_PATTERN.source} (lowercase, 2-64 chars).`,
    )
  }

  if (!tool.description || tool.description.trim().length < 10) {
    errors.push(`Tool "${tool.name}" must have a clear description (>= 10 chars).`)
  }

  if (typeof tool.execute !== 'function') {
    errors.push(`Tool "${tool.name}" must define an execute function.`)
  }

  if (!tool.inputSchema || tool.inputSchema.type !== 'object') {
    errors.push(`Tool "${tool.name}" inputSchema.type must be "object".`)
  } else {
    const propKeys = Object.keys(tool.inputSchema.properties ?? {})
    for (const reqKey of tool.inputSchema.required ?? []) {
      if (!propKeys.includes(reqKey)) {
        errors.push(
          `Tool "${tool.name}" required field "${reqKey}" is missing from inputSchema.properties.`,
        )
      }
    }
  }

  return errors
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function validateToolInput(
  input: unknown,
  schema: WebMcpJsonSchema,
): { valid: true; data: Record<string, unknown> } | { valid: false; error: string } {
  if (!isPlainObject(input)) {
    return { valid: false, error: 'Tool input must be a JSON object.' }
  }

  const required = schema.required ?? []
  for (const field of required) {
    const val = input[field]
    if (val === undefined || val === null || val === '') {
      return { valid: false, error: `Missing required parameter "${field}".` }
    }
  }

  if (schema.additionalProperties === false) {
    for (const key of Object.keys(input)) {
      if (!(key in schema.properties)) {
        return {
          valid: false,
          error: `Unexpected parameter "${key}" is not allowed by schema.`,
        }
      }
    }
  }

  for (const [key, prop] of Object.entries(schema.properties)) {
    const value = input[key]
    if (value === undefined) continue

    if (prop.type === 'string') {
      if (typeof value !== 'string') {
        return { valid: false, error: `Parameter "${key}" must be a string.` }
      }
      if (prop.minLength !== undefined && value.length < prop.minLength) {
        return {
          valid: false,
          error: `Parameter "${key}" must be at least ${prop.minLength} characters.`,
        }
      }
      if (prop.maxLength !== undefined && value.length > prop.maxLength) {
        return {
          valid: false,
          error: `Parameter "${key}" must be at most ${prop.maxLength} characters.`,
        }
      }
      if (prop.enum && !prop.enum.includes(value)) {
        return {
          valid: false,
          error: `Parameter "${key}" must be one of: ${prop.enum.join(', ')}.`,
        }
      }
    } else if (prop.type === 'number' || prop.type === 'integer') {
      if (typeof value !== 'number' || Number.isNaN(value)) {
        return { valid: false, error: `Parameter "${key}" must be a number.` }
      }
      if (prop.type === 'integer' && !Number.isInteger(value)) {
        return { valid: false, error: `Parameter "${key}" must be an integer.` }
      }
    } else if (prop.type === 'boolean') {
      if (typeof value !== 'boolean') {
        return { valid: false, error: `Parameter "${key}" must be a boolean.` }
      }
    } else if (prop.type === 'array') {
      if (!Array.isArray(value)) {
        return { valid: false, error: `Parameter "${key}" must be an array.` }
      }
    } else if (prop.type === 'object') {
      if (!isPlainObject(value)) {
        return { valid: false, error: `Parameter "${key}" must be an object.` }
      }
    }
  }

  return { valid: true, data: input }
}
