import { describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { UNLIMITED } from '@phanki/shared'
import { DeckOptionsDialog } from '@/components/deck-options'
import { db } from '@/lib/db'
import { createDeck, deckConfig } from '@/lib/repo'

describe('deck options', () => {
  it('"Sem limite" stores an unlimited daily limit and unticking restores the default', async () => {
    const deck = await createDeck('Inglês')
    const { unmount } = render(<DeckOptionsDialog deck={deck} onClose={() => {}} />)
    const [newBox] = screen.getAllByRole('checkbox', { name: 'Sem limite' })
    fireEvent.click(newBox)
    expect((screen.getByLabelText('Novas por dia') as HTMLInputElement).disabled).toBe(true)
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }))
    await waitFor(async () => expect(deckConfig(await db.decks.get(deck.id)).newPerDay).toBe(UNLIMITED))
    unmount()

    render(<DeckOptionsDialog deck={(await db.decks.get(deck.id))!} onClose={() => {}} />)
    const [box] = screen.getAllByRole('checkbox', { name: 'Sem limite' })
    expect(box.getAttribute('data-state')).toBe('checked')
    fireEvent.click(box)
    expect((screen.getByLabelText('Novas por dia') as HTMLInputElement).value).toBe('20')
  })
})
