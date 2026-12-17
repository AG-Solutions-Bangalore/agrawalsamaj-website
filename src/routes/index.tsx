import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { crmRoutes } from './crm.routes'
import { standaloneWebRoutes, webRoutes } from './web.routes'

/** Single source of truth for all application routes. */
export const routeConfig: RouteObject[] = [webRoutes, ...standaloneWebRoutes, ...crmRoutes]

export function createAppRouter() {
  return createBrowserRouter(routeConfig)
}

export const router = typeof window !== 'undefined' ? createAppRouter() : null

export { webRoutes }
