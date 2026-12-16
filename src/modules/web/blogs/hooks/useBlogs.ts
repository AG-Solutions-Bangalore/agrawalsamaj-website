import { useLoader } from '@/lib/use-loader'
import { getBlogBySlugData, getBlogsData, getBlogsSnapshot } from '../api/blogs.api'

export function useBlogs() {
  return useLoader(getBlogsData, 'blogs', getBlogsSnapshot)
}

export function useBlogDetail(slug: string) {
  return useLoader(
    () => getBlogBySlugData(slug),
    slug,
    () => getBlogsSnapshot().posts.find((item) => item.slug === slug) ?? null,
  )
}
