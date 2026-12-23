import { useEffect, useId, useRef, useState, type ReactNode } from 'react'

const PATHS = {
  play: 'M7 4.5q0-1.6 1.5-.7L20 11q1.6 1 0 2L8.500 20.200Q7 21 7 19.500Z',
  undo: 'M4 9h11a5 5 0 0 1 0 10h-5 M8 5L4 9l4 4',
  close: 'M6 6l12 12M6 18L18 6',
  next: 'M5 12h14M13 6l6 6-6 6',
  check: 'M4 12l5 5L20 6',
  copy: 'M9 9h11v11H9z M5 15H4V4h11v1',
  bell: 'M6 17V11a6 6 0 0 1 12 0v6l2 2H4z M10 21h4',
  bulb: 'M9 18h6 M10 21h4 M9 15c0-2-4-3-4-7a7 7 0 0 1 14 0c0 4-4 5-4 7',
  swap: 'M4 8h13M14 4l4 4-4 4M20 16H7M10 12l-4 4 4 4',
  restart: 'M4 12a8 8 0 1 0 2.500-5.800M4 4v5h5'
}
export function Icon({ name, size = 20 }: { name: keyof typeof PATHS; size?: number }) {
  const solid = name === 'play'
  return <svg className="icon" aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill={solid ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth={solid ? 1 : 2.2} strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>
}

export function Mark({ size = 30 }: { size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="4 10 56 46">
    <path d="M29 20c-3-5-8-7-12-7C10 13 6 19 6 26c0 12 13 19 23 27Z" fill="var(--used)" />
    <path d="M35 20c3-5 8-7 12-7 7 0 11 6 11 13 0 12-13 19-23 27Z" fill="var(--fresh)" />
  </svg>
}

export function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId()
  useEffect(() => { const el = ref.current!, before = document.activeElement as HTMLElement | null; el.showModal(); return () => { el.close(); before?.focus() } }, [])
  return <dialog ref={ref} aria-labelledby={id} onCancel={close} onClick={e => { if (e.target === ref.current) close() }}>
    <div className="dialog-body">
      <div className="between"><h2 id={id}>{title}</h2>
        <button type="button" className="icon-button" onClick={close} aria-label="Close"><Icon name="close" /></button></div>
      {children}
    </div>
  </dialog>
}

/** One choice out of a few, as large side-by-side buttons. */
export function Choice<T extends string>({ label, options, value, change }: { label: string; options: readonly T[]; value: T; change: (v: T) => void }) {
  const name = useId()
  return <fieldset className="choice"><legend>{label}</legend>
    <div>{options.map(o => <label key={o}><input type="radio" name={name} checked={value === o} onChange={() => change(o)} /><span>{o}</span></label>)}</div>
  </fieldset>
}

export function useCalm() {
  const query = '(prefers-reduced-motion: reduce)'
  const [calm, setCalm] = useState(() => matchMedia(query).matches)
  useEffect(() => { const m = matchMedia(query), f = () => setCalm(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f) }, [])
  return calm
}

export function CopyButton({ text, plain, children }: { text: string; plain?: boolean; children: ReactNode }) {
  const [state, setState] = useState<'' | 'done' | 'select'>('')
  const box = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (state === 'select') box.current?.select() }, [state])
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState('done'); setTimeout(() => setState(''), 2500) } catch { setState('select') }
  }
  return <>
    <button type="button" className={plain ? 'secondary' : 'primary'} onClick={copy}><Icon name={state === 'done' ? 'check' : 'copy'} />{state === 'done' ? 'Copied' : children}</button>
    <span className="sr" role="status">{state === 'done' ? 'Copied' : ''}</span>
    {state === 'select' && <label className="field">Copying is blocked here. Copy this text yourself:
      <textarea ref={box} readOnly rows={4} value={text} /></label>}
  </>
}

export function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type: type + ';charset=utf-8' })), a = document.createElement('a')
  a.download = name; a.href = url; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
