import type {
  WebMcpCapability,
  WebMcpToolContext,
  WebMcpToolDefinition,
  WebMcpToolExecutionResult,
} from '../types'
import { detectWebMcpCapability, getNativeModelContext } from './capability'
import { validateToolDefinition, validateToolInput } from './validation'

interface RegisteredEntry {
  tool: WebMcpToolDefinition<Record<string, unknown>>
  controller: AbortController | null
  registeredInBrowser: boolean
}

function formatResult(
  payload: unknown,
  isError = false,
): WebMcpToolExecutionResult {
  return {
    content: [
      {
        type: 'text',
        text: typeof payload === 'string' ? payload : JSON.stringify(payload),
      },
    ],
    ...(typeof payload === 'object' && payload !== null
      ? { structuredContent: payload }
      : {}),
    ...(isError ? { isError: true } : {}),
  }
}

/**
 * Centralized WebMCP tool registry managing validation, duplicate protection,
 * safe execution, native browser registration, and AbortSignal cleanup.
 */
export class WebMcpToolRegistry {
  private readonly entries = new Map<string, RegisteredEntry>()

  getCapability(): WebMcpCapability {
    return detectWebMcpCapability()
  }

  list(): WebMcpToolDefinition<Record<string, unknown>>[] {
    return Array.from(this.entries.values(), (entry) => entry.tool)
  }

  has(name: string): boolean {
    return this.entries.has(name)
  }

  getBrowserRegisteredCount(): number {
    let count = 0
    for (const entry of this.entries.values()) {
      if (entry.registeredInBrowser) count += 1
    }
    return count
  }

  async register<TInput extends Record<string, unknown>>(
    tool: WebMcpToolDefinition<TInput>,
  ): Promise<{ registeredInBrowser: boolean; error?: string }> {
    const typedTool = tool as unknown as WebMcpToolDefinition<
      Record<string, unknown>
    >

    if (this.entries.has(typedTool.name)) {
      return {
        registeredInBrowser:
          this.entries.get(typedTool.name)?.registeredInBrowser ?? false,
        error: `Tool "${typedTool.name}" is already registered.`,
      }
    }

    const validationErrors = validateToolDefinition(typedTool)
    if (validationErrors.length > 0) {
      throw new Error(validationErrors.join(' '))
    }

    const native = getNativeModelContext()
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null

    const entry: RegisteredEntry = {
      tool: typedTool,
      controller,
      registeredInBrowser: false,
    }
    this.entries.set(typedTool.name, entry)

    if (!native) {
      return { registeredInBrowser: false }
    }

    const safeExecute = (
      input: Record<string, unknown>,
      client?: WebMcpToolContext,
    ) => this.execute(typedTool.name, input, client)

    try {
      const registrationPromise = Promise.resolve(
        native.context.registerTool(
          {
            name: typedTool.name,
            title: typedTool.title,
            description: typedTool.description,
            inputSchema: typedTool.inputSchema,
            annotations: typedTool.annotations,
            execute: safeExecute,
          },
          controller ? { signal: controller.signal } : undefined,
        ),
      )

      if (typeof native.context.waitForToolsUntil === 'function') {
        native.context.waitForToolsUntil(registrationPromise)
      }

      await registrationPromise
      entry.registeredInBrowser = true
      return { registeredInBrowser: true }
    } catch (error) {
      return {
        registeredInBrowser: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to register WebMCP tool in browser.',
      }
    }
  }

  async execute(
    name: string,
    rawInput: unknown = {},
    client?: WebMcpToolContext,
  ): Promise<WebMcpToolExecutionResult> {
    const entry = this.entries.get(name)
    if (!entry) {
      return formatResult({ error: `Tool "${name}" is not registered.` }, true)
    }

    const schemaCheck = validateToolInput(rawInput, entry.tool.inputSchema)
    if (!schemaCheck.valid) {
      return formatResult({ error: schemaCheck?.error }, true)
    }

    if (entry.tool.validate) {
      const customError = entry.tool.validate(schemaCheck.data)
      if (customError) {
        return formatResult({ error: customError }, true)
      }
    }

    try {
      const output = await entry.tool.execute(schemaCheck.data, client)
      return formatResult(output)
    } catch (error) {
      return formatResult(
        {
          error:
            error instanceof Error ? error.message : 'Tool execution failed.',
        },
        true,
      )
    }
  }

  async unregister(name: string): Promise<void> {
    const entry = this.entries.get(name)
    if (!entry) return

    this.entries.delete(name)
    entry.controller?.abort()

    if (entry.registeredInBrowser) {
      const native = getNativeModelContext()
      if (native?.context.unregisterTool) {
        try {
          await native.context.unregisterTool(name)
        } catch {
          // Ignore browser cleanup failures when AbortSignal already detached.
        }
      }
    }
  }

  async clear(): Promise<void> {
    const names = Array.from(this.entries.keys())
    await Promise.all(names.map((name) => this.unregister(name)))
  }
}

export const webMcpRegistry = new WebMcpToolRegistry()
