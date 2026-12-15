import type { RouteObject } from 'react-router-dom'
import { NotFoundPage } from '@/components/common'
import { WebLayout } from '@/components/layouts'
import { ROUTES } from '@/constants'
import { HomePage } from '@/modules/web/home'

/** Centralised public website route configuration. */
export const webRoutes: RouteObject = {
  path: ROUTES.home,
  Component: WebLayout,
  children: [
    { index: true, Component: HomePage },
    { path: '*', Component: NotFoundPage },
  ],
}
