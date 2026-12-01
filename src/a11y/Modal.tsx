import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { getTabbables } from './focus'

export interface ModalProps {
  open: boolean
  onClose: () => void
  /** Accessible name. Rendered as the visible heading and wired up via aria-labelledby. */
  title: string
  /** Optional supporting text, wired up via aria-describedby. */
  description?: string
  /** Element to focus on open. Defaults to the first tabbable element in the dialog. */
  initialFocusRef?: RefObject<HTMLElement | null>
  /** role="alertdialog" for interruptions that need a response; backdrop click no longer dismisses. */
  alert?: boolean
  children: ReactNode
}

/**
 * Modal dialog per the WAI-ARIA APG "Dialog (Modal)" pattern.
 *
 * - role=dialog + aria-modal + accessible name/description
 * - focus moves in on open, Tab/Shift+Tab wrap inside, Escape closes
 * - everything outside is made `inert` while open (so AT can't wander out either)
 * - focus returns to whatever was focused before opening
 * - page scroll is locked while open
 */
export function Modal({
  open,
  onClose,
  title,
  description,
  initialFocusRef,
  alert = false,
  children,
}: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null)
  const portalRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const descId = useId()

  useEffect(() => {
    if (!open) return

    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = dialogRef.current
    const portal = portalRef.current
    if (!dialog || !portal) return

    // 1. Make the rest of the page inert (covers mouse, keyboard and screen reader).
    const inerted: HTMLElement[] = []
    for (const child of Array.from(document.body.children)) {
      if (child instanceof HTMLElement && child !== portal && !child.inert) {
        child.inert = true
        inerted.push(child)
      }
    }

    // 2. Lock scroll, compensating for the vanished scrollbar so layout doesn't jump.
    const { overflow, paddingRight } = document.body.style
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    document.body.style.overflow = 'hidden'
    if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`

    // 3. Move focus in.
    const target = initialFocusRef?.current ?? getTabbables(dialog)[0] ?? dialog
    target.focus()

    return () => {
      for (const el of inerted) el.inert = false
      document.body.style.overflow = overflow
      document.body.style.paddingRight = paddingRight
      // 4. Return focus to the opener (skipped if it was removed from the DOM).
      if (opener && opener.isConnected) opener.focus()
    }
  }, [open, initialFocusRef])

  if (!open) return null

  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    if (e.key !== 'Tab') return

    const dialog = dialogRef.current
    if (!dialog) return
    const tabbables = getTabbables(dialog)
    if (tabbables.length === 0) {
      e.preventDefault()
      dialog.focus()
      return
    }
    const first = tabbables[0]
    const last = tabbables[tabbables.length - 1]
    const active = document.activeElement
    // Wrap at the edges. Also catch focus sitting on the dialog container itself.
    if (e.shiftKey && (active === first || active === dialog)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && (active === last || active === dialog)) {
      e.preventDefault()
      first.focus()
    }
  }

  return createPortal(
    <div ref={portalRef}>
      <div
        className="pg-backdrop"
        onMouseDown={(e) => {
          // Only a direct press on the backdrop dismisses; a drag that starts inside the dialog won't.
          if (!alert && e.target === e.currentTarget) onClose()
        }}
      >
        <div
          ref={dialogRef}
          className="pg-modal"
          role={alert ? 'alertdialog' : 'dialog'}
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
        >
          <h2 id={titleId} className="pg-modal-title">
            {title}
          </h2>
          {description && (
            <p id={descId} className="pg-modal-desc">
              {description}
            </p>
          )}
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}
