import { describe, expect, it } from 'vitest'
import { fromEditorHtml, nextClozeNumber, toEditorHtml, wrapSelectionInCloze } from '@/lib/rich-text'

describe('rich text fields', () => {
  it('keeps line breaks of plain-text fields and sanitizes markup', () => {
    expect(toEditorHtml('one\ntwo')).toBe('one<br>two')
    expect(toEditorHtml('<b>bold</b>\n[sound:a.mp3]')).toBe('<b>bold</b>\n[sound:a.mp3]')
    expect(toEditorHtml('<img src="x.jpg" onerror="alert(1)"><script>alert(2)</script>')).toBe('<img src="x.jpg">')
  })

  it('stores an emptied field as an empty string', () => {
    for (const empty of ['', '<br>', ' ', '&nbsp;', '<div><br></div>']) expect(fromEditorHtml(empty)).toBe('')
    expect(fromEditorHtml('<b>x</b>')).toBe('<b>x</b>')
  })

  it('numbers clozes after the highest one in any field', () => {
    expect(nextClozeNumber(['plain'])).toBe(1)
    expect(nextClozeNumber(['{{c1::a}} {{c3::b}}', '{{c2::c}}'])).toBe(4)
  })

  it('wraps the selection in a cloze, keeping its formatting', () => {
    const root = document.createElement('div')
    root.innerHTML = 'I <b>have</b> been'
    document.body.append(root)
    const range = document.createRange()
    range.selectNodeContents(root.querySelector('b')!)
    document.getSelection()!.removeAllRanges()
    document.getSelection()!.addRange(range)

    expect(wrapSelectionInCloze(root, 2)).toBe(true)
    expect(root.innerHTML).toBe('I <b>{{c2::have}}</b> been')

    const outside = document.createElement('div')
    expect(wrapSelectionInCloze(outside, 1)).toBe(false)
    root.remove()
  })
})
