import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { App } from '@/App'
import { ensureBuiltins } from '@/lib/db'
import { setSettings } from '@/lib/settings'

vi.mock('@/lib/platform', () => ({ isNative: true, reviewOnly: true }))
// jsdom has no matchMedia (used by the theme hook)
window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia

afterEach(cleanup)

async function open(path: string) {
  await ensureBuiltins()
  setSettings({ token: 'token' })
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('phone app (review only)', () => {
  it('offers decks, stats and settings, but no authoring', async () => {
    await open('/')
    await screen.findAllByText('Default')
    const links = screen.getAllByRole('link').map((a) => a.textContent)
    expect(links).toEqual(expect.arrayContaining(['Decks', 'Estatísticas', 'Ajustes']))
    expect(links).not.toContain('Adicionar')
    expect(links).not.toContain('Cartas')
    expect(screen.queryByText('Novo deck')).toBeNull()
    expect(screen.queryByLabelText('Opções do deck')).toBeNull()
  })

  it('sends authoring urls back to the decks', async () => {
    for (const path of ['/add', '/browse', '/edit/some-note']) {
      await open(path)
      expect(await screen.findByRole('heading', { name: 'Decks' })).toBeTruthy()
      cleanup()
    }
  })

  it('settings keep device options and drop the Anki import', async () => {
    await open('/settings')
    expect(await screen.findByText('Velocidade da voz')).toBeTruthy()
    expect(screen.getByText('Tema')).toBeTruthy()
    expect(screen.queryByText('Importar do Anki')).toBeNull()
  })
})
