# NOTES: my components vs shadcn/ui

I built a modal, tabs and a disclosure by hand in [src/a11y/](src/a11y/), then added shadcn's dialog
and tabs and compared them in a real browser using only the keyboard.

All three of mine work by keyboard. The modal traps focus and returns it on close. The build passes with strict TypeScript and no `any` in component props.

One thing to know first: shadcn's files are mostly styling. The behaviour comes from Base UI
(`@base-ui/react`), which the current shadcn CLI uses instead of Radix.

## What shadcn handled that I missed

1. **Close button.** shadcn's dialog has an X button with a screen-reader label. Mine only closes with Escape,
   a backdrop click, or buttons I add myself.
2. **Trigger ARIA.** shadcn's trigger sets `aria-haspopup` and `aria-expanded` and manages open state. My
   trigger is a plain button, so a screen reader isn't told it opens a dialog.
3. **Focus guards.** Base UI puts guard elements around the dialog so focus can't slip out, for example
   from the browser's address bar. Mine only catches Tab at the first and last elements.
4. **Where focus goes.** Base UI lets you set both where focus starts and where it returns. Mine only
   sets where it starts.
5. **iOS scroll lock.** My scroll lock is `overflow: hidden` on the body, which doesn't stop iOS Safari
   from scrolling the page behind the dialog. Base UI has iOS-specific handling.
6. **Animations.** shadcn keeps the dialog mounted until its exit animation finishes. Mine unmounts
   instantly, and I didn't add reduced-motion handling to the dialog.
7. **RTL.** Base UI's tabs flip the arrow keys for right-to-left languages. Mine are hard-coded.
8. **Disabled tabs.** In shadcn a disabled tab can still be focused (`aria-disabled`), so screen reader
   users can find it. Mine uses native `disabled` and skips it entirely.

## Where mine differs

- **Arrow keys select the tab in mine.** In shadcn they only move focus, and you press Enter or Space
  to select. I picked automatic activation as the default because the panels show instantly. Mine also has a manual mode.
- **`aria-controls` always points at a real panel.** shadcn only renders the selected panel, so the other
  tabs have no `aria-controls`. I keep every panel in the DOM and use `hidden`. The cost is that all panels mount.
- **`inert` on the page behind the dialog.** shadcn uses `aria-hidden` on the root, which hides it from
  screen readers but doesn't by itself remove it from the tab order. I also set `aria-modal`, which
  shadcn's dialog didn't have in my test.

## Gotchas

- Tab arrow handling has to work from the list of enabled tabs only, or wrap-around and Home/End break.
- In manual mode the roving tabindex has to follow focus, not selection.
- TypeScript 7 doesn't allow `baseUrl`, so the `@/*` alias uses `paths` only.
- The shadcn CLI added an unrelated npm package called `cn` and imported from it. I replaced it with the
  standard `clsx` plus `tailwind-merge` version in [src/lib/utils.ts](src/lib/utils.ts) and removed the package.

## Not tested

Real screen readers (NVDA, VoiceOver). I only checked keyboard behaviour and DOM state.
