import DOMPurify from 'dompurify'

/**
 * Field value -> HTML for the editable field. Plain-text fields written before
 * the rich editor keep their line breaks; markup is sanitized because it is
 * placed in the live page while editing.
 */
export function toEditorHtml(value: string): string {
  const html = /<[a-z][\s\S]*>/i.test(value) ? value : value.replace(/\r?\n/g, '<br>')
  return DOMPurify.sanitize(html)
}

/** Editable field HTML -> stored value: an emptied field is stored as ''. */
export function fromEditorHtml(html: string): string {
  return /^(\s|<br\s*\/?>|&nbsp;|<div>(<br\s*\/?>)?<\/div>)*$/i.test(html) ? '' : html
}

/** Next free cloze number across all fields. */
export function nextClozeNumber(values: string[]): number {
  return Math.max(0, ...values.flatMap((v) => [...v.matchAll(/\{\{c(\d+)::/g)].map((m) => Number(m[1])))) + 1
}

/**
 * Wraps the current selection inside `root` in {{cN::…}}, keeping any formatting
 * inside it. Returns false when the selection is not in `root`.
 */
export function wrapSelectionInCloze(root: HTMLElement, n: number): boolean {
  const sel = root.ownerDocument.getSelection()
  if (!sel?.rangeCount) return false
  const range = sel.getRangeAt(0)
  if (!root.contains(range.commonAncestorContainer)) return false
  const doc = root.ownerDocument
  const end = range.cloneRange()
  end.collapse(false)
  const close = doc.createTextNode('}}')
  end.insertNode(close)
  range.insertNode(doc.createTextNode(`{{c${n}::`))
  // Put the caret after the cloze so typing continues outside it.
  const after = doc.createRange()
  after.setStartAfter(close)
  after.collapse(true)
  sel.removeAllRanges()
  sel.addRange(after)
  return true
}
