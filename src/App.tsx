import { useMemo } from 'react'
import { RouterProvider, type DataRouter } from 'react-router-dom'
import { GlassToaster } from '@/components/ui/liquid-glass/glass-toast'
import { createAppRouter, router as browserRouter } from '@/routes'
import { Seo, SeoProvider } from '@/seo'

interface AppProps {
  router?: DataRouter
}

function App({ router }: AppProps) {
  const activeRouter = useMemo(() => router ?? browserRouter ?? createAppRouter(), [router])

  return (
    <SeoProvider>
      <Seo router={activeRouter} />
      <RouterProvider router={activeRouter} />
      <GlassToaster title="Notifications" />
    </SeoProvider>
  )
}

export default App
