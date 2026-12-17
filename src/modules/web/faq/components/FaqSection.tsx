import { useFaq } from '../hooks/useFaq'
import { FaqPanel } from './FaqPanel'

interface FaqSectionProps {
  slug: string
}

export function FaqSection({ slug }: FaqSectionProps) {
  const { data: faqs } = useFaq(slug)

  if (!faqs || faqs.length === 0) return null

  return <FaqPanel key={slug} items={faqs} />
}
