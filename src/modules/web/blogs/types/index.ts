export interface BlogPost {
  id: string
  slug: string
  title: string
  summary: string
  content: string
  category: string
  featured: boolean
  date: string
  image?: string
}

export interface BlogsPageData {
  featured: BlogPost[]
  posts: BlogPost[]
}
