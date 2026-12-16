import { useMemo } from 'react'
import { RouterProvider, type DataRouter } from 'react-router-dom'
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
    </SeoProvider>
  )
}

export default App
