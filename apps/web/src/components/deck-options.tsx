import { useState } from 'react'
import { DEFAULT_DECK_CONFIG, UNLIMITED, type Deck, type DeckConfig } from '@phanki/shared'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { deckConfig, updateDeckConfig } from '@/lib/repo'

export function DeckOptionsDialog({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const [cfg, setCfg] = useState<DeckConfig>(deckConfig(deck))
  const num = (k: keyof DeckConfig, label: string, props: React.ComponentProps<'input'> = {}) => (
    <div className="grid gap-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} type="number" value={cfg[k] as number} onChange={(e) => setCfg({ ...cfg, [k]: Number(e.target.value) })} {...props} />
    </div>
  )
  const limit = (k: 'newPerDay' | 'reviewsPerDay', label: string) => {
    const unlimited = cfg[k] >= UNLIMITED
    return (
      <div className="grid gap-1.5">
        <Label htmlFor={k}>{label}</Label>
        <Input id={k} type="number" min={0} value={unlimited ? '' : cfg[k]} placeholder={unlimited ? 'Sem limite' : undefined} disabled={unlimited} onChange={(e) => setCfg({ ...cfg, [k]: Number(e.target.value) })} />
        <label className="flex items-center gap-2 text-sm text-muted-foreground">
          <Checkbox checked={unlimited} onCheckedChange={(v) => setCfg({ ...cfg, [k]: v ? UNLIMITED : DEFAULT_DECK_CONFIG[k] })} />
          Sem limite
        </label>
      </div>
    )
  }
  const steps = (k: 'learningSteps' | 'relearningSteps', label: string) => (
    <div className="grid gap-1.5">
      <Label htmlFor={k}>{label}</Label>
      <Input id={k} value={cfg[k].join(' ')} onChange={(e) => setCfg({ ...cfg, [k]: e.target.value.split(/\s+/).filter(Boolean) })} placeholder="1m 10m" />
    </div>
  )
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Opções · {deck.name.split('::').pop()}</DialogTitle>
          <DialogDescription>Os limites valem para este deck incluindo os subdecks.</DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4">
          {limit('newPerDay', 'Novas por dia')}
          {limit('reviewsPerDay', 'Revisões por dia')}
          {num('retention', 'Retenção desejada', { min: 0.7, max: 0.99, step: 0.01 })}
          {num('maxInterval', 'Intervalo máximo (dias)', { min: 1 })}
          {steps('learningSteps', 'Passos de aprendizado')}
          {steps('relearningSteps', 'Passos de reaprendizado')}
          <div className="col-span-2 grid gap-1.5">
            <Label htmlFor="ttsAutoplay">Ler com voz quando a carta não tiver áudio</Label>
            <Select value={cfg.ttsAutoplay} onValueChange={(v) => setCfg({ ...cfg, ttsAutoplay: v as DeckConfig['ttsAutoplay'] })}>
              <SelectTrigger id="ttsAutoplay" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="device">Como nos ajustes do aparelho</SelectItem>
                <SelectItem value="question">Na frente</SelectItem>
                <SelectItem value="answer">No verso</SelectItem>
                <SelectItem value="off">Nunca</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            onClick={async () => {
              await updateDeckConfig(deck, { ...cfg, retention: Math.min(0.99, Math.max(0.7, cfg.retention)) })
              onClose()
            }}
          >
            Salvar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
