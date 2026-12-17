import type { NativeModelContext, WebMcpCapability } from '../types'

interface DocumentWithModelContext extends Document {
  modelContext?: NativeModelContext
}

interface NavigatorWithModelContext extends Navigator {
  modelContext?: NativeModelContext
}

/**
 * Resolves the native WebMCP API surface if exposed by the browser.
 * Prefers `document.modelContext` (current spec) and falls back to
 * `navigator.modelContext` for earlier experimental builds.
 * Returns `null` during SSR or when unsupported.
 */
export function getNativeModelContext(): {
  context: NativeModelContext
  surface: 'document' | 'navigator'
} | null {
  if (typeof document !== 'undefined') {
    const doc = document as DocumentWithModelContext
    if (
      'modelContext' in doc &&
      doc.modelContext != null &&
      typeof doc.modelContext.registerTool === 'function'
    ) {
      return { context: doc.modelContext, surface: 'document' }
    }
  }

  if (typeof navigator !== 'undefined') {
    const nav = navigator as NavigatorWithModelContext
    if (
      'modelContext' in nav &&
      nav.modelContext != null &&
      typeof nav.modelContext.registerTool === 'function'
    ) {
      return { context: nav.modelContext, surface: 'navigator' }
    }
  }

  return null
}

/**
 * Inspects WebMCP browser capability without mutating globals or faking APIs.
 */
export function detectWebMcpCapability(): WebMcpCapability {
  const resolved = getNativeModelContext()
  if (!resolved) {
    return {
      supported: false,
      surface: 'none',
      supportsAbortSignal: false,
      supportsWaitForToolsUntil: false,
      supportsUnregisterTool: false,
    }
  }

  const { context, surface } = resolved
  return {
    supported: true,
    surface,
    supportsAbortSignal: typeof AbortController !== 'undefined',
    supportsWaitForToolsUntil: typeof context.waitForToolsUntil === 'function',
    supportsUnregisterTool: typeof context.unregisterTool === 'function',
  }
}
