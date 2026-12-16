export interface FaqItem {
  id: string
  sort?: string
  /** Non-empty only on the first record of a group (the group heading row). */
  heading?: string
  question: string
  answer: string
}

export interface FaqGroup {
  key: string
  heading?: string
  items: FaqItem[]
}
