import { createElement, useId, useState, type ReactNode } from 'react'

export interface DisclosureProps {
  /** Text of the toggle button. */
  summary: string
  /** Heading level wrapping the button, so the section shows up in the document outline. */
  headingLevel?: 2 | 3 | 4 | 5 | 6
  defaultOpen?: boolean
  children: ReactNode
}

/**
 * Disclosure (show/hide) per the WAI-ARIA APG "Disclosure" pattern.
 *
 * A real <button> gives Enter/Space and focusability for free; the state lives in
 * aria-expanded, and aria-controls points at the region it toggles.
 */
export function Disclosure({
  summary,
  headingLevel = 3,
  defaultOpen = false,
  children,
}: DisclosureProps) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()

  const button = (
    <button
      type="button"
      className="pg-disclosure-button"
      aria-expanded={open}
      aria-controls={panelId}
      onClick={() => setOpen((o) => !o)}
    >
      <span aria-hidden="true" className="pg-chevron" data-open={open}>
        ▸
      </span>
      {summary}
    </button>
  )

  return (
    <div className="pg-disclosure">
      {createElement(`h${headingLevel}`, { className: 'pg-disclosure-heading' }, button)}
      <div id={panelId} hidden={!open} className="pg-disclosure-panel">
        {children}
      </div>
    </div>
  )
}
