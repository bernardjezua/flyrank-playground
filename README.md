# A11y playground

Standalone accessibility drill (not part of the capstone): three components built by hand against
the WAI-ARIA Authoring Practices, then compared with shadcn/ui. See [NOTES.md](NOTES.md).

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # strict typecheck + production build
```

- Hand-built, no libraries: [src/a11y/](src/a11y/) (`Modal`, `Tabs`, `Disclosure`)
- shadcn output, unmodified except the `cn` import: [src/components/ui/](src/components/ui/)
- Demo page showing both side by side: [src/App.tsx](src/App.tsx)

## Status

| Criterion | Result |
|---|---|
| Modal, tabs, disclosure fully keyboard operable | Yes (30 scripted keyboard-only checks passed) |
| Modal traps focus and returns it on close | Yes |
| NOTES.md names 2+ concrete gaps vs shadcn | Yes (8 listed) |
| TypeScript strict, no `any` in component props | Yes (`npm run build` passes) |
| Real screen reader testing | Not done |

## Keyboard test script

Unplug the mouse. **Tab / Shift+Tab** move between controls, **Enter / Space** activate.

- **Modal:** open "Edit profile". Focus lands in the Name field. Tab cycles Name, Cancel, Save and
  back. Shift+Tab wraps backwards. **Escape** closes and focus returns to the button.
- **Tabs:** Tab onto the tablist, then **Left/Right** (Up/Down for vertical), **Home/End**. The
  disabled tab is skipped. Tab again enters the panel. In the manual set, arrows move focus and
  **Enter/Space** selects.
- **Disclosure:** Tab to the button, **Enter** or **Space** toggles.
