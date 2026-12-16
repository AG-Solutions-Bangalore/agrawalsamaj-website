import { resolveSeo } from '../config'
import {
  buildPageSchemas,
  createBreadcrumbSchema,
  createOrganizationSchema,
  createWebPageSchema,
  createWebsiteSchema,
  type JsonLdSchema,
} from '../schemas'

export {
  buildPageSchemas,
  createBreadcrumbSchema,
  createOrganizationSchema,
  createWebPageSchema,
  createWebsiteSchema,
  type JsonLdSchema,
}

export interface StructuredDataAuditSummary {
  supported: boolean
  scriptCount: number
  schemaTypes: string[]
  duplicateTypes: string[]
  invalidJsonCount: number
  missingContextCount: number
}

/**
 * Generates deduplicated JSON-LD schemas for a pathname using the shared SEO
 * configuration without inventing unverified fields.
 */
export function getAgenticPageSchemas(pathname: string): JsonLdSchema[] {
  const resolved = resolveSeo(pathname)
  return buildPageSchemas(resolved)
}

/**
 * Validates rendered `<script type="application/ld+json">` tags in the DOM to
 * confirm valid JSON-LD and detect duplicate schema emissions. SSR-safe.
 */
export function auditStructuredData(): StructuredDataAuditSummary {
  if (typeof document === 'undefined') {
    return {
      supported: false,
      scriptCount: 0,
      schemaTypes: [],
      duplicateTypes: [],
      invalidJsonCount: 0,
      missingContextCount: 0,
    }
  }

  const scripts = Array.from(
    document.querySelectorAll('script[type="application/ld+json"]'),
  )
  const seenTypes = new Set<string>()
  const duplicateTypes = new Set<string>()
  const schemaTypes: string[] = []
  let invalidJsonCount = 0
  let missingContextCount = 0

  for (const script of scripts) {
    const raw = script.textContent?.trim()
    if (!raw) {
      invalidJsonCount += 1
      continue
    }

    try {
      const parsed = JSON.parse(raw) as Record<string, unknown>
      if (!parsed['@context']) {
        missingContextCount += 1
      }
      const schemaType =
        typeof parsed['@type'] === 'string' ? parsed['@type'] : 'Unknown'
      schemaTypes.push(schemaType)
      if (seenTypes.has(schemaType)) {
        duplicateTypes.add(schemaType)
      } else {
        seenTypes.add(schemaType)
      }
    } catch {
      invalidJsonCount += 1
    }
  }

  return {
    supported: true,
    scriptCount: scripts.length,
    schemaTypes,
    duplicateTypes: Array.from(duplicateTypes),
    invalidJsonCount,
    missingContextCount,
  }
}
