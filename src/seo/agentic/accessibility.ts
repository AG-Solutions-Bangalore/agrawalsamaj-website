export interface AccessibilityIssue {
  rule:
    | 'button-name'
    | 'link-name'
    | 'input-label'
    | 'form-semantics'
    | 'aria-hidden-focus'
    | 'image-alt'
  selector: string
  message: string
}

export interface AccessibilityAuditSummary {
  supported: boolean
  checkedElements: number
  issues: AccessibilityIssue[]
}

function getAccessibleName(el: Element): string {
  const ariaLabel = el.getAttribute('aria-label')?.trim()
  if (ariaLabel) return ariaLabel

  const labelledBy = el.getAttribute('aria-labelledby')
  if (labelledBy && typeof document !== 'undefined') {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
      .join(' ')
      .trim()
    if (text) return text
  }

  const titleAttr = el.getAttribute('title')?.trim()
  if (titleAttr) return titleAttr

  const imgAlt = el.querySelector('img[alt]')?.getAttribute('alt')?.trim()
  if (imgAlt) return imgAlt

  const textContent = el.textContent?.replace(/\s+/g, ' ').trim() ?? ''
  return textContent
}

function describeElement(el: Element): string {
  const tag = el.tagName.toLowerCase()
  const id = el.id ? `#${el.id}` : ''
  const name = el.getAttribute('name') ? `[name="${el.getAttribute('name')}"]` : ''
  return `${tag}${id}${name}`
}

function hasFormControlLabel(control: Element): boolean {
  if (control.getAttribute('aria-label')?.trim()) return true
  if (control.getAttribute('aria-labelledby')?.trim()) return true
  if (control.closest('label')) return true

  const id = control.getAttribute('id')
  if (id && typeof document !== 'undefined') {
    if (document.querySelector(`label[for="${CSS.escape(id)}"]`)) {
      return true
    }
  }

  return false
}

/**
 * Inspects rendered DOM controls for agent-centric accessibility tree quality.
 * Safe to import in SSR (returns `{ supported: false }` when `document` is absent).
 */
export function auditAgenticAccessibility(
  root?: ParentNode,
): AccessibilityAuditSummary {
  if (typeof document === 'undefined') {
    return { supported: false, checkedElements: 0, issues: [] }
  }

  const scope = root ?? document
  const issues: AccessibilityIssue[] = []
  let checkedElements = 0

  scope.querySelectorAll('button, [role="button"]').forEach((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return
    checkedElements += 1
    if (!getAccessibleName(el)) {
      issues.push({
        rule: 'button-name',
        selector: describeElement(el),
        message: 'Button or [role="button"] lacks an accessible name.',
      })
    }
  })

  scope.querySelectorAll('a[href], [role="link"]').forEach((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return
    checkedElements += 1
    if (!getAccessibleName(el)) {
      issues.push({
        rule: 'link-name',
        selector: describeElement(el),
        message: 'Link lacks meaningful text or aria-label.',
      })
    }
  })

  scope.querySelectorAll('input, select, textarea').forEach((el) => {
    const type = el.getAttribute('type')?.toLowerCase()
    if (type === 'hidden') return
    checkedElements += 1
    if (!hasFormControlLabel(el)) {
      issues.push({
        rule: 'input-label',
        selector: describeElement(el),
        message: 'Form control lacks an associated <label> or aria-label.',
      })
    }
  })

  scope
    .querySelectorAll('[aria-hidden="true"] a[href], [aria-hidden="true"] button, [aria-hidden="true"] input')
    .forEach((el) => {
      checkedElements += 1
      issues.push({
        rule: 'aria-hidden-focus',
        selector: describeElement(el),
        message: 'Focusable control is nested inside aria-hidden="true".',
      })
    })

  scope.querySelectorAll('img').forEach((img) => {
    checkedElements += 1
    const isDecorative = img.getAttribute('aria-hidden') === 'true'
    if (!img.hasAttribute('alt') && !isDecorative) {
      issues.push({
        rule: 'image-alt',
        selector: describeElement(img),
        message: 'Non-decorative <img> is missing an alt attribute.',
      })
    }
  })

  return {
    supported: true,
    checkedElements,
    issues,
  }
}
