import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

export interface TabItem {
  /** Stable key, also used to derive DOM ids. */
  id: string
  label: string
  content: ReactNode
  disabled?: boolean
}

export interface TabsProps {
  tabs: readonly TabItem[]
  /** Accessible name for the tablist. */
  label: string
  /** "automatic": arrow keys move focus and select. "manual": arrows only move focus; Enter/Space selects. */
  activation?: 'automatic' | 'manual'
  orientation?: 'horizontal' | 'vertical'
  defaultTabId?: string
}

/**
 * Tabs per the WAI-ARIA APG "Tabs" pattern.
 *
 * - tablist / tab / tabpanel roles with aria-selected, aria-controls, aria-labelledby
 * - roving tabindex: only one tab is in the Tab order; the panel is the next stop
 * - Left/Right (Up/Down when vertical) wrap and skip disabled tabs; Home/End jump to the ends
 */
export function Tabs({
  tabs,
  label,
  activation = 'automatic',
  orientation = 'horizontal',
  defaultTabId,
}: TabsProps) {
  const baseId = useId()
  const enabled = tabs.filter((t) => !t.disabled)
  const [selectedId, setSelectedId] = useState<string | undefined>(defaultTabId ?? enabled[0]?.id)
  // In manual mode focus can sit on a tab that isn't selected; the roving tabindex follows focus.
  const [focusedId, setFocusedId] = useState<string | undefined>(selectedId)
  const tabRefs = useRef(new Map<string, HTMLButtonElement>())

  const tabDomId = (id: string) => `${baseId}-tab-${id}`
  const panelDomId = (id: string) => `${baseId}-panel-${id}`

  function moveTo(id: string) {
    tabRefs.current.get(id)?.focus()
    setFocusedId(id)
    if (activation === 'automatic') setSelectedId(id)
  }

  function handleKeyDown(e: KeyboardEvent<HTMLButtonElement>, currentId: string) {
    const prevKey = orientation === 'horizontal' ? 'ArrowLeft' : 'ArrowUp'
    const nextKey = orientation === 'horizontal' ? 'ArrowRight' : 'ArrowDown'
    const i = enabled.findIndex((t) => t.id === currentId)
    let next: TabItem | undefined

    switch (e.key) {
      case nextKey:
        next = enabled[(i + 1) % enabled.length]
        break
      case prevKey:
        next = enabled[(i - 1 + enabled.length) % enabled.length]
        break
      case 'Home':
        next = enabled[0]
        break
      case 'End':
        next = enabled[enabled.length - 1]
        break
      default:
        return
    }
    e.preventDefault()
    if (next) moveTo(next.id)
  }

  // Exactly one tab carries tabIndex=0 (the focused one, falling back to the selected one).
  const tabStopId = focusedId ?? selectedId

  return (
    <div className="pg-tabs" data-orientation={orientation}>
      <div role="tablist" aria-label={label} aria-orientation={orientation} className="pg-tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            ref={(el) => {
              if (el) tabRefs.current.set(tab.id, el)
              else tabRefs.current.delete(tab.id)
            }}
            type="button"
            role="tab"
            id={tabDomId(tab.id)}
            aria-selected={tab.id === selectedId}
            aria-controls={panelDomId(tab.id)}
            tabIndex={tab.id === tabStopId ? 0 : -1}
            // Native `disabled` removes it from focus and click; arrow-key navigation skips it too.
            disabled={tab.disabled}
            className="pg-tab"
            onClick={() => {
              setSelectedId(tab.id)
              setFocusedId(tab.id)
            }}
            onFocus={() => setFocusedId(tab.id)}
            onKeyDown={(e) => handleKeyDown(e, tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          role="tabpanel"
          id={panelDomId(tab.id)}
          aria-labelledby={tabDomId(tab.id)}
          // A Tab stop so keyboard users can reach/scroll content that has no focusable children.
          tabIndex={0}
          hidden={tab.id !== selectedId}
          className="pg-tabpanel"
        >
          {tab.content}
        </div>
      ))}
    </div>
  )
}
