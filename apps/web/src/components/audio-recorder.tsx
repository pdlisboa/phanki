import { useEffect, useRef, useState } from 'react'
import { Mic, Square } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { addLocalMedia, recordingFormat } from '@/lib/media'
import { cn } from '@/lib/utils'

const MAX_SECONDS = 60

/** Records from the microphone and hands back the stored file name. */
export function AudioRecorder({ onRecorded, label = 'Gravar áudio' }: { onRecorded: (name: string) => void; label?: string }) {
  const [seconds, setSeconds] = useState<number | null>(null)
  const recorder = useRef<MediaRecorder | null>(null)

  useEffect(() => () => recorder.current?.stream.getTracks().forEach((t) => t.stop()), [])

  useEffect(() => {
    if (seconds === null) return
    if (seconds >= MAX_SECONDS) return void recorder.current?.stop()
    const t = setTimeout(() => setSeconds(seconds + 1), 1000)
    return () => clearTimeout(t)
  }, [seconds])

  async function start() {
    const format = typeof MediaRecorder === 'undefined' ? undefined : recordingFormat((m) => MediaRecorder.isTypeSupported(m))
    if (!format || !navigator.mediaDevices?.getUserMedia) return void toast.error('Este navegador não grava áudio')
    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
    } catch {
      return void toast.error('Permita o uso do microfone para gravar')
    }
    const chunks: Blob[] = []
    const rec = new MediaRecorder(stream, { mimeType: format.mime })
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = async () => {
      stream.getTracks().forEach((t) => t.stop())
      recorder.current = null
      setSeconds(null)
      if (!chunks.length) return
      const name = `rec-${crypto.randomUUID()}.${format.ext}`
      await addLocalMedia(name, new Blob(chunks, { type: format.mime.split(';')[0] }))
      onRecorded(name)
    }
    recorder.current = rec
    rec.start()
    setSeconds(0)
  }

  const recording = seconds !== null
  return (
    <Button
      type="button"
      variant="ghost"
      size={recording ? 'sm' : 'icon'}
      className={cn(recording ? 'h-7 gap-1 px-2 text-red-600 dark:text-red-400' : 'size-7')}
      aria-label={recording ? 'Parar gravação' : label}
      title={recording ? 'Parar gravação' : label}
      onMouseDown={(e) => e.preventDefault()}
      onClick={() => (recording ? recorder.current?.stop() : void start())}
    >
      {recording ? (
        <>
          <Square className="size-3 fill-current" />
          <span className="tabular-nums">0:{String(seconds).padStart(2, '0')}</span>
        </>
      ) : (
        <Mic className="size-4" />
      )}
    </Button>
  )
}
