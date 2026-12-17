export type {
  AgenticCheckStatus,
  AgenticValidationReport,
  AgenticValidationResult,
  DeclarativeFormAttributes,
  DeclarativeParamAttributes,
  NativeModelContext,
  WebMcpApiSurface,
  WebMcpCapability,
  WebMcpJsonSchema,
  WebMcpJsonSchemaProperty,
  WebMcpRegistrationOptions,
  WebMcpSchemaPropertyType,
  WebMcpToolAnnotations,
  WebMcpToolContext,
  WebMcpToolDefinition,
  WebMcpToolExecutionResult,
} from './types'

export {
  detectWebMcpCapability,
  getNativeModelContext,
} from './webmcp/capability'
export { WebMcpToolRegistry, webMcpRegistry } from './webmcp/registry'
export {
  CONTACT_FORM_WEBMCP,
  createSiteWebMcpTools,
  type SiteToolFactoryOptions,
} from './webmcp/tools'
export { useAgenticWebMcp } from './webmcp/useWebMcp'
export {
  validateToolDefinition,
  validateToolInput,
} from './webmcp/validation'

export { generateLlmsTxt, type LlmsPageEntry } from './llms'
export {
  fetchLlmsTxtStatus,
  getDiscoverabilitySummary,
  getSiteLlmsTxt,
  validateLlmsTxtSyntax,
  type DiscoverabilitySummary,
  type LlmsSyntaxValidation,
} from './discoverability'

export {
  auditAgenticAccessibility,
  type AccessibilityAuditSummary,
  type AccessibilityIssue,
} from './accessibility'

export {
  LAYOUT_STABILITY_GUIDELINES,
  auditLayoutStability,
  type LayoutStabilityAuditSummary,
  type LayoutStabilityGuideline,
} from './layout-stability'

export {
  auditStructuredData,
  buildPageSchemas,
  createBreadcrumbSchema,
  createOrganizationSchema,
  createWebPageSchema,
  createWebsiteSchema,
  getAgenticPageSchemas,
  type JsonLdSchema,
  type StructuredDataAuditSummary,
} from './structured-data'

export { runAgenticValidation } from './validation'
