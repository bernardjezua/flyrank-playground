import { useRef, useState } from 'react'
import { Disclosure } from '@/a11y/Disclosure'
import { Modal } from '@/a11y/Modal'
import { Tabs, type TabItem } from '@/a11y/Tabs'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Tabs as ShadTabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import './playground.css'

const demoTabs: TabItem[] = [
  { id: 'one', label: 'Overview', content: <p>Overview panel. Press Tab to move from the tab into this panel.</p> },
  { id: 'two', label: 'Details', content: <p>Details panel with a <a href="#details">focusable link</a>.</p> },
  { id: 'three', label: 'Disabled', content: <p>Never shown.</p>, disabled: true },
  { id: 'four', label: 'History', content: <p>History panel.</p> },
]

function HandBuilt() {
  const [open, setOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [name, setName] = useState('')
  const nameRef = useRef<HTMLInputElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)

  return (
    <section aria-labelledby="hand-heading">
      <h2 id="hand-heading">Hand-built (no libraries)</h2>

      <h3>Modal dialog</h3>
      <div className="pg-row">
        <button type="button" className="pg-btn" onClick={() => setOpen(true)}>
          Edit profile
        </button>
        <button type="button" className="pg-btn" onClick={() => setConfirmOpen(true)}>
          Delete account…
        </button>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Edit profile"
        description="Tab cycles inside this dialog. Escape closes it and returns focus to the button."
        initialFocusRef={nameRef}
      >
        <label className="pg-field">
          Name
          <input ref={nameRef} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <div className="pg-row pg-end">
          <button type="button" className="pg-btn" onClick={() => setOpen(false)}>
            Cancel
          </button>
          <button type="button" className="pg-btn pg-primary" onClick={() => setOpen(false)}>
            Save
          </button>
        </div>
      </Modal>

      <Modal
        alert
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Delete account?"
        description="This cannot be undone."
        initialFocusRef={cancelRef}
      >
        <div className="pg-row pg-end">
          <button ref={cancelRef} type="button" className="pg-btn" onClick={() => setConfirmOpen(false)}>
            Cancel
          </button>
          <button type="button" className="pg-btn pg-danger" onClick={() => setConfirmOpen(false)}>
            Delete
          </button>
        </div>
      </Modal>

      <h3>Tabs (automatic activation)</h3>
      <Tabs label="Account sections" tabs={demoTabs} />

      <h3>Tabs (manual activation, vertical)</h3>
      <Tabs label="Settings sections" tabs={demoTabs} activation="manual" orientation="vertical" />

      <h3>Disclosure</h3>
      <Disclosure summary="What is a disclosure?" headingLevel={4}>
        <p>A button that shows or hides a section of content. Enter or Space toggles it.</p>
      </Disclosure>
      <Disclosure summary="Open by default" headingLevel={4} defaultOpen>
        <p>
          Panel content with a <a href="#x">link</a>.
        </p>
      </Disclosure>
    </section>
  )
}

function Shadcn() {
  return (
    <section aria-labelledby="shad-heading">
      <h2 id="shad-heading">shadcn/ui (for comparison)</h2>

      <h3>Dialog</h3>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>Make changes to your profile here.</DialogDescription>
          </DialogHeader>
          <label className="pg-field">
            Name
            <input />
          </label>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
            <Button>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <h3>Tabs</h3>
      <ShadTabs defaultValue="one">
        <TabsList>
          <TabsTrigger value="one">Overview</TabsTrigger>
          <TabsTrigger value="two">Details</TabsTrigger>
          <TabsTrigger value="three" disabled>
            Disabled
          </TabsTrigger>
          <TabsTrigger value="four">History</TabsTrigger>
        </TabsList>
        <TabsContent value="one">Overview panel.</TabsContent>
        <TabsContent value="two">
          Details panel with a <a href="#details">focusable link</a>.
        </TabsContent>
        <TabsContent value="four">History panel.</TabsContent>
      </ShadTabs>
    </section>
  )
}

export default function App() {
  return (
    <main className="pg-page">
      <h1>Accessibility drill</h1>
      <p>Keyboard-only: Tab / Shift+Tab, Enter, Space, Escape, arrow keys, Home, End.</p>
      <div className="pg-columns">
        <HandBuilt />
        <Shadcn />
      </div>
    </main>
  )
}
