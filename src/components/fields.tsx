import { useId, type ReactNode } from 'react'
import { Info } from 'lucide-react'

export function NumberField({ label, value, onChange, suffix, min = 0, max, step = 1, hint }: { label: string; value: number; onChange: (value: number) => void; suffix: string; min?: number; max?: number; step?: number; hint?: string }) {
  const id = useId()
  return (
    <label className="number-field" htmlFor={id}>
      <span>{label}</span>
      <div>
        <input id={id} type="number" inputMode="decimal" value={value} min={min} max={max} step={step} onChange={(event) => onChange(Number(event.target.value))} />
        <span>{suffix}</span>
      </div>
      {hint && <small>{hint}</small>}
    </label>
  )
}

export function ErrorText({ children }: { children: ReactNode }) {
  return <p className="error-text" role="alert">{children}</p>
}

export function CalculationNotice({ children }: { children: ReactNode }) {
  return <div className="calculation-notice"><Info size={18} /><p>{children}</p></div>
}
