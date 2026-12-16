import {
  COMMITTEE_MEMBERS,
  COMMITTEE_WINGS,
  CORE_SERVICES,
  HOME_SEO,
  ORGANIZATION,
  type WingId,
} from '@/constants'
import { PRERENDER_ROUTES, ROUTE_SEO, toCanonicalUrl } from '../../config'
import type {
  DeclarativeFormAttributes,
  DeclarativeParamAttributes,
  WebMcpToolDefinition,
} from '../types'

/**
 * Declarative WebMCP HTML attributes for the community contact/helpdesk enquiry form.
 * Intentionally omits `toolautosubmit` so human review/confirmation stays intact.
 */
export const CONTACT_FORM_WEBMCP: {
  form: DeclarativeFormAttributes
  fields: Record<
    'userName' | 'userEmail' | 'userMobile' | 'userMessage',
    DeclarativeParamAttributes
  >
} = {
  form: {
    toolname: 'submit_community_enquiry',
    tooldescription: `Submit a community welfare, membership, or general enquiry to ${ORGANIZATION.displayName}.`,
  },
  fields: {
    userName: {
      toolparamdescription: 'The enquirer’s full name.',
    },
    userEmail: {
      toolparamdescription: 'The enquirer’s reply email address.',
    },
    userMobile: {
      toolparamdescription: 'The enquirer’s mobile or phone number.',
    },
    userMessage: {
      toolparamdescription:
        'Brief summary of the membership, event, matrimony, or Agra Seva enquiry.',
    },
  },
}

export interface SiteToolFactoryOptions {
  onNavigate?: (path: string) => void
}

/**
 * Builds read-only & navigation WebMCP tools backed strictly by `@/constants`
 * and `src/seo/config.ts`.
 */
export function createSiteWebMcpTools(
  options: SiteToolFactoryOptions = {},
): WebMcpToolDefinition<Record<string, unknown>>[] {
  const tools: WebMcpToolDefinition<Record<string, unknown>>[] = [
    {
      name: 'get_organization_profile',
      title: 'Get Organization Profile',
      description: `Retrieve factual identification, motto, and overview for ${ORGANIZATION.displayName}.`,
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
      },
      execute: () => ({
        name: ORGANIZATION.name,
        displayName: ORGANIZATION.displayName,
        tagline: ORGANIZATION.logoTagline,
        description: HOME_SEO.description,
        mottoEnglish: ORGANIZATION.mottoEnglish,
        mottoHindi: ORGANIZATION.mottoHindi,
        website: ORGANIZATION.websiteUrl,
        address: ORGANIZATION.address,
      }),
    },
    {
      name: 'list_committee_wings',
      title: 'List Committee Wings & Members',
      description:
        'List the committee wings (Main Executive, Yuva, Mahila) and optionally filter committee members by wing.',
      inputSchema: {
        type: 'object',
        properties: {
          wing: {
            type: 'string',
            description: 'Optional wing identifier ("main", "yuva", or "mahila").',
            enum: ['main', 'yuva', 'mahila'],
          },
        },
        additionalProperties: false,
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
      },
      execute: (input) => {
        const wingFilter = typeof input.wing === 'string' ? (input.wing as WingId) : undefined
        const members = wingFilter
          ? COMMITTEE_MEMBERS.filter((m) => m.wing === wingFilter)
          : COMMITTEE_MEMBERS

        return {
          wings: COMMITTEE_WINGS.map((w) => ({
            id: w.id,
            name: w.name,
            path: w.path,
            description: w.description,
          })),
          memberCount: members.length,
          members: members.map((m) => ({
            name: m.name,
            role: m.role,
            wing: m.wing,
            isOfficeBearer: m.isOfficeBearer,
          })),
        }
      },
    },
    {
      name: 'list_core_services',
      title: 'List Community Services',
      description:
        'List the community services offered by Agrawal Samaj Karnataka (counseling, matrimony, 24/7 welfare support).',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Optional keyword to filter services.',
            maxLength: 80,
          },
        },
        additionalProperties: false,
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
      },
      execute: (input) => {
        const query =
          typeof input.query === 'string' ? input.query.trim().toLowerCase() : ''
        const matched = query
          ? CORE_SERVICES.filter(
              (s) =>
                s.title.toLowerCase().includes(query) ||
                s.description.toLowerCase().includes(query),
            )
          : CORE_SERVICES

        return {
          count: matched.length,
          services: matched.map((service) => ({
            title: service.title,
            description: service.description,
            highlights: service.highlights,
          })),
        }
      },
    },
    {
      name: 'get_contact_details',
      title: 'Get Samaj Office Contact Details',
      description:
        'Retrieve office address, phone numbers, email, and working hours for Agrawal Samaj Karnataka.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
      },
      execute: () => ({
        email: ORGANIZATION.email,
        mobile: ORGANIZATION.mobile,
        landline: ORGANIZATION.landline,
        address: ORGANIZATION.address,
        workingHours: ORGANIZATION.workingHours,
        website: ORGANIZATION.websiteUrl,
      }),
    },
    {
      name: 'list_public_pages',
      title: 'List Public Pages',
      description:
        'List all public indexable pages on the website along with their canonical URLs and descriptions.',
      inputSchema: {
        type: 'object',
        properties: {},
        additionalProperties: false,
      },
      annotations: {
        readOnlyHint: true,
        idempotentHint: true,
      },
      execute: () => ({
        pages: PRERENDER_ROUTES.map((routePath) => {
          const meta = ROUTE_SEO[routePath]
          return {
            path: routePath,
            canonical: toCanonicalUrl(routePath),
            title: meta?.title ?? ORGANIZATION.displayName,
            description: meta?.description ?? HOME_SEO.description,
          }
        }),
      }),
    },
  ]

  if (options.onNavigate) {
    const navigateFn = options.onNavigate
    tools.push({
      name: 'navigate_to_page',
      title: 'Navigate to Public Page',
      description:
        'Navigate the browser to an approved public page route on the website.',
      inputSchema: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'Target public route path.',
            enum: [...PRERENDER_ROUTES],
          },
        },
        required: ['path'],
        additionalProperties: false,
      },
      annotations: {
        idempotentHint: true,
      },
      validate: (input) => {
        const target = input.path
        if (
          typeof target !== 'string' ||
          !(PRERENDER_ROUTES as readonly string[]).includes(target)
        ) {
          return `Navigation is restricted to public routes: ${PRERENDER_ROUTES.join(', ')}.`
        }
        return null
      },
      execute: (input) => {
        const target = String(input.path)
        navigateFn(target)
        return {
          navigatedTo: target,
          canonical: toCanonicalUrl(target),
        }
      },
    })
  }

  return tools
}
