import { useLoader } from '@/lib/use-loader'
import { getBlogBySlugData, getBlogsData } from '../api/blogs.api'

export function useBlogs() {
  return useLoader(getBlogsData, 'blogs')
}

export function useBlogDetail(slug: string) {
  return useLoader(() => getBlogBySlugData(slug), slug)
}
