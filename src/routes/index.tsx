import { createBrowserRouter, type RouteObject } from 'react-router-dom'
import { webRoutes } from './web.routes'

/** Single source of truth for all application routes. */
export const routeConfig: RouteObject[] = [webRoutes]

export const router = createBrowserRouter(routeConfig)

export { webRoutes }
