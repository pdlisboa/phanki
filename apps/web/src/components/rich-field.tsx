import { forwardRef, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { Bold, Italic, RemoveFormatting, Strikethrough, Underline } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { fromEditorHtml, toEditorHtml } from '@/lib/rich-text'
import { cn } from '@/lib/utils'

interface Props {
  id?: string
  value: string
  onChange: (html: string) => void
  autoFocus?: boolean
  className?: string
}

/**
 * An HTML field edited in place, like Anki's editor. It keeps whatever markup the
 * note already has (imported decks are full of it) instead of rewriting it.
 */
export const RichField = forwardRef<HTMLDivElement, Props>(function RichField({ id, value, onChange, autoFocus, className }, ref) {
  const el = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => el.current!)
  // Last value this field emitted: if `value` matches, the DOM already shows it,
  // and rewriting innerHTML would throw the caret to the start.
  const emitted = useRef<string | null>(null)

  useLayoutEffect(() => {
    if (!el.current || value === emitted.current) return
    el.current.innerHTML = toEditorHtml(value)
    emitted.current = value
  }, [value])

  useLayoutEffect(() => {
    if (autoFocus) el.current?.focus()
  }, [autoFocus])

  function emit() {
    const html = fromEditorHtml(el.current?.innerHTML ?? '')
    emitted.current = html
    onChange(html)
  }

  return (
    <div
      id={id}
      ref={el}
      role="textbox"
      aria-multiline
      contentEditable
      suppressContentEditableWarning
      data-rich-field
      className={cn(
        'min-h-16 w-full break-words rounded-md border border-input bg-transparent px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 dark:bg-input/30 [&_img]:inline-block [&_img]:max-h-32',
        className,
      )}
      onInput={emit}
      onPaste={(e) => {
        // Pasted web pages bring fonts, sizes and colors along: keep the text only.
        e.preventDefault()
        document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
      }}
    />
  )
})

const COLORS = [
  { name: 'Vermelho', value: '#dc2626' },
  { name: 'Laranja', value: '#ea580c' },
  { name: 'Verde', value: '#16a34a' },
  { name: 'Azul', value: '#2563eb' },
]

/** Formatting for whichever rich field has focus; buttons never take focus away. */
export function RichToolbar() {
  const run = (command: string, arg?: string) => {
    if (!(document.activeElement as HTMLElement | null)?.closest('[data-rich-field]')) return
    document.execCommand('styleWithCSS', false, 'false')
    document.execCommand(command, false, arg)
    // execCommand fires `input`, which the field turns into onChange.
  }
  const tool = (label: string, shortcut: string, icon: React.ReactNode, command: string) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button type="button" variant="ghost" size="icon" className="size-8" aria-label={label} onMouseDown={(e) => e.preventDefault()} onClick={() => run(command)}>
          {icon}
        </Button>
      </TooltipTrigger>
      <TooltipContent>
        {label}
        {shortcut && <span className="ml-1 opacity-70">{shortcut}</span>}
      </TooltipContent>
    </Tooltip>
  )
  return (
    <div className="flex flex-wrap items-center gap-0.5 rounded-md border bg-muted/30 p-1" role="toolbar" aria-label="Formatação">
      {tool('Negrito', 'Ctrl/⌘+B', <Bold />, 'bold')}
      {tool('Itálico', 'Ctrl/⌘+I', <Italic />, 'italic')}
      {tool('Sublinhado', 'Ctrl/⌘+U', <Underline />, 'underline')}
      {tool('Tachado', '', <Strikethrough />, 'strikeThrough')}
      <span className="mx-1 h-5 w-px bg-border" />
      {COLORS.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-label={`Cor ${c.name.toLowerCase()}`}
          title={c.name}
          className="size-6 rounded-full border-2 border-background ring-1 ring-border"
          style={{ background: c.value }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => run('foreColor', c.value)}
        />
      ))}
      <span className="mx-1 h-5 w-px bg-border" />
      {tool('Limpar formatação', '', <RemoveFormatting />, 'removeFormat')}
    </div>
  )
}
