import {
  BookOpen, ChevronLeft, CircleAlert, Compass, CreditCard, DoorOpen, HeartHandshake, LayoutGrid, Palette,
  Ruler, ShieldCheck, Shirt, Smile, Tag, TrendingUp, Users, type LucideIcon,
} from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import type { ThemeId } from '../domain/types'

const themeIcons: Record<ThemeId, LucideIcon> = {
  frway: Compass,
  management: Users,
  service: HeartHandshake,
  grades: TrendingUp,
  couleurs: Palette,
  tailles: Ruler,
  produits: Shirt,
  caisse: CreditCard,
  cabines: DoorOpen,
  markdown: Tag,
  layout: LayoutGrid,
  securite: ShieldCheck,
  accueil: Smile,
}

export function ThemeIcon({ id }: { id: ThemeId }) {
  const Icon = themeIcons[id] ?? BookOpen
  return <Icon className="theme-icon" size={22} strokeWidth={1.75} aria-hidden />
}

export function UnverifiedBadge() {
  return (
    <span className="badge">
      <CircleAlert size={14} aria-hidden /> À vérifier
    </span>
  )
}

export function Bar({ value, label, mark }: { value: number; label: string; mark?: number }) {
  return (
    <div className="bar" role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className="bar-fill" style={{ width: `${value}%` }} />
      {mark !== undefined && <div className="bar-mark" style={{ left: `${mark}%` }} />}
    </div>
  )
}

export function BackButton({ onClick, label = 'Retour' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" className="back" onClick={onClick}>
      <ChevronLeft size={20} aria-hidden /> {label}
    </button>
  )
}

/** Demande de confirmation affichée dans la page. */
export function Confirm(props: {
  title: string
  children?: ReactNode
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
  onCancel: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.focus({ preventScroll: true })
    ref.current?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <div className="card confirm" role="group" aria-label={props.title} tabIndex={-1} ref={ref}>
      <strong>{props.title}</strong>
      {props.children}
      <div className="row-buttons">
        <button type="button" className="button secondary" onClick={props.onCancel}>
          {props.cancelLabel ?? 'Annuler'}
        </button>
        <button type="button" className="button danger" onClick={props.onConfirm}>
          {props.confirmLabel}
        </button>
      </div>
    </div>
  )
}
