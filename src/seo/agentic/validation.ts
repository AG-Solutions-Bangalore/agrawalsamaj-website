import { auditAgenticAccessibility } from './accessibility'
import {
  fetchLlmsTxtStatus,
  getDiscoverabilitySummary,
  getSiteLlmsTxt,
  validateLlmsTxtSyntax,
} from './discoverability'
import { auditLayoutStability } from './layout-stability'
import { auditStructuredData } from './structured-data'
import type {
  AgenticValidationReport,
  AgenticValidationResult,
} from './types'
import { webMcpRegistry } from './webmcp/registry'
import { validateToolDefinition } from './webmcp/validation'

const OFFICIAL_LIGHTHOUSE_DISCLAIMER =
  'Local diagnostic checks only. Does not represent or compute an official Google Lighthouse Agentic Browsing score; run Lighthouse v13+/Chrome 150+ against a production build for official audits.'

/**
 * Runs deterministic local agentic readiness checks across WebMCP,
 * discoverability (`llms.txt`), accessibility, layout stability, and JSON-LD.
 * Safe in both browser and SSR environments; never fabricates Lighthouse scores.
 */
export async function runAgenticValidation(options?: {
  checkRemoteLlms?: boolean
}): Promise<AgenticValidationReport> {
  const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined'
  const results: AgenticValidationResult[] = []

  // 1. WebMCP browser capability & registered tool count
  const capability = webMcpRegistry.getCapability()
  const registeredTools = webMcpRegistry.list()
  const browserRegisteredCount = webMcpRegistry.getBrowserRegisteredCount()

  if (!isBrowser) {
    results.push({
      name: 'WebMCP Browser Capability',
      category: 'webmcp',
      status: 'unsupported',
      description: 'WebMCP browser capability checks require a browser runtime.',
      recommendedFix: 'Run agentic validation in Chrome 150+ with #enable-webmcp-testing enabled.',
    })
  } else if (!capability.supported) {
    results.push({
      name: 'WebMCP Browser Capability',
      category: 'webmcp',
      status: 'unsupported',
      description:
        'Neither document.modelContext nor navigator.modelContext is exposed in this browser.',
      recommendedFix:
        'Test in Chrome 150+ with chrome://flags/#enable-webmcp-testing enabled, or register for the WebMCP origin trial.',
    })
  } else {
    results.push({
      name: 'WebMCP Browser Capability',
      category: 'webmcp',
      status: browserRegisteredCount > 0 ? 'pass' : 'warning',
      description: `WebMCP API detected via ${capability.surface}.modelContext (${browserRegisteredCount} browser-registered tools).`,
      recommendedFix:
        browserRegisteredCount > 0
          ? null
          : 'Mount useAgenticWebMcp() or call webMcpRegistry.register() for site tools.',
      details: { capability, browserRegisteredCount },
    })
  }

  // 2. WebMCP tool schema validity
  const invalidTools = registeredTools
    .map((tool) => ({ name: tool.name, errors: validateToolDefinition(tool) }))
    .filter((item) => item.errors.length > 0)

  results.push({
    name: 'WebMCP Tool Schema Validity',
    category: 'webmcp',
    status:
      registeredTools.length === 0
        ? 'warning'
        : invalidTools.length === 0
          ? 'pass'
          : 'fail',
    description:
      registeredTools.length === 0
        ? 'No imperative tools are currently registered in webMcpRegistry.'
        : invalidTools.length === 0
          ? `All ${registeredTools.length} registered tool schemas are valid.`
          : `${invalidTools.length} tool definition(s) failed schema validation.`,
    recommendedFix:
      registeredTools.length === 0
        ? 'Register site WebMCP tools via createSiteWebMcpTools().'
        : invalidTools.length > 0
          ? invalidTools.map((t) => `${t.name}: ${t.errors.join(', ')}`).join(' | ')
          : null,
    details: { toolCount: registeredTools.length, invalidTools },
  })

  // 3. Discoverability & llms.txt syntax
  const llmsContent = getSiteLlmsTxt()
  const llmsSyntax = validateLlmsTxtSyntax(llmsContent)
  const discoverability = getDiscoverabilitySummary()

  results.push({
    name: 'Discoverability & llms.txt Generation',
    category: 'discoverability',
    status: llmsSyntax.valid ? 'pass' : 'fail',
    description: llmsSyntax.valid
      ? `Generated llms.txt is valid (${llmsSyntax.length} chars, ${discoverability.publicPages.length} public pages).`
      : `Generated llms.txt has syntax issues: ${llmsSyntax.issues.join(' ')}`,
    recommendedFix: llmsSyntax.valid ? null : llmsSyntax.issues.join(' '),
    details: { llmsSyntax, publicPages: discoverability.publicPages.length },
  })

  if (options?.checkRemoteLlms && isBrowser) {
    const remote = await fetchLlmsTxtStatus()
    results.push({
      name: 'Domain Root /llms.txt Availability',
      category: 'discoverability',
      status: remote.available ? 'pass' : 'fail',
      description: remote.available
        ? `/llms.txt responded with HTTP ${remote.status}.`
        : `/llms.txt was not reachable (status: ${remote.status ?? 'network error'}).`,
      recommendedFix: remote.available
        ? null
        : 'Ensure vite.config.ts emits dist/llms.txt and serves /llms.txt in dev/preview.',
    })
  }

  // 4. Accessibility signals
  const a11y = auditAgenticAccessibility()
  results.push({
    name: 'Agent-Centric Accessibility Signals',
    category: 'accessibility',
    status: !a11y.supported
      ? 'unsupported'
      : a11y.issues.length === 0
        ? 'pass'
        : 'fail',
    description: !a11y.supported
      ? 'DOM accessibility inspection requires a browser runtime.'
      : a11y.issues.length === 0
        ? `Checked ${a11y.checkedElements} DOM elements with 0 accessibility-tree issues.`
        : `Found ${a11y.issues.length} accessibility issue(s) across ${a11y.checkedElements} elements.`,
    recommendedFix:
      a11y.issues.length > 0
        ? a11y.issues.map((i) => `${i.selector}: ${i.message}`).join(' | ')
        : null,
    details: a11y.supported ? { issues: a11y.issues } : undefined,
  })

  // 5. Layout stability signals
  const layout = auditLayoutStability()
  results.push({
    name: 'Layout Stability & Image Space Reservation',
    category: 'layout-stability',
    status: !layout.supported
      ? 'unsupported'
      : layout.unsizedImages.length === 0 && layout.clsRating !== 'poor'
        ? layout.clsRating === 'needs-improvement'
          ? 'warning'
          : 'pass'
        : 'fail',
    description: !layout.supported
      ? 'Layout stability inspection requires a browser runtime.'
      : `CLS=${layout.clsScore ?? 'n/a'} (${layout.clsRating}), unsized images=${layout.unsizedImages.length}.`,
    recommendedFix:
      layout.unsizedImages.length > 0
        ? `Reserve dimensions or aspect-ratio on: ${layout.unsizedImages.join(', ')}`
        : null,
    details: layout.supported ? { ...layout } : undefined,
  })

  // 6. Structured data validity
  const sd = auditStructuredData()
  results.push({
    name: 'Structured Data (JSON-LD) Validity',
    category: 'structured-data',
    status: !sd.supported
      ? 'unsupported'
      : sd.scriptCount > 0 &&
          sd.invalidJsonCount === 0 &&
          sd.missingContextCount === 0 &&
          sd.duplicateTypes.length === 0
        ? 'pass'
        : sd.scriptCount === 0
          ? 'warning'
          : 'fail',
    description: !sd.supported
      ? 'DOM JSON-LD inspection requires a browser runtime.'
      : `Detected ${sd.scriptCount} JSON-LD script(s) (${sd.schemaTypes.join(', ') || 'none'}).`,
    recommendedFix:
      sd.duplicateTypes.length > 0
        ? `Remove duplicate JSON-LD types: ${sd.duplicateTypes.join(', ')}`
        : sd.invalidJsonCount > 0
          ? 'Fix malformed JSON-LD script blocks.'
          : null,
    details: sd.supported ? { ...sd } : undefined,
  })

  const summary = {
    total: results.length,
    pass: results.filter((r) => r.status === 'pass').length,
    fail: results.filter((r) => r.status === 'fail').length,
    warning: results.filter((r) => r.status === 'warning').length,
    unsupported: results.filter((r) => r.status === 'unsupported').length,
  }

  return {
    timestamp: new Date().toISOString(),
    environment: isBrowser ? 'browser' : 'ssr',
    officialLighthouseDisclaimer: OFFICIAL_LIGHTHOUSE_DISCLAIMER,
    summary,
    results,
  }
}
