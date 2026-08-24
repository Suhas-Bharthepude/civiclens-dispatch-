import { SEVERITY_ORDER, STATUS_ORDER } from '../lib/severity'
import { SeverityChip, StatusChip, SeverityDot } from '../components/ui/Chip'
import { Button } from '../components/ui/Button'

/* Reachable at ?styleguide. Kept in the app rather than in a separate tool so
   the primitives are always reviewed on the surfaces they actually render on.
   The grayscale column is the point: severity has to survive losing its hue. */

function Row({ label, children }) {
  return (
    <div className="flex items-center gap-4 py-2 border-b border-border">
      <span className="w-28 shrink-0 text-label uppercase text-ink-muted">{label}</span>
      <div className="flex items-center gap-2 flex-wrap">{children}</div>
    </div>
  )
}

function Section({ title, children }) {
  return (
    <section className="mb-10">
      <h2 className="text-heading text-ink mb-3">{title}</h2>
      {children}
    </section>
  )
}

export default function StyleGuide() {
  return (
    <div className="min-h-screen bg-background p-10">
      <div className="max-w-3xl">
        <h1 className="text-display text-ink mb-1">Console primitives</h1>
        <p className="text-body text-ink-2 mb-10">
          Dark-only. Severity and status hexes are validated against the surface — see index.css.
        </p>

        <Section title="Severity — full color">
          <Row label="Chips">
            {SEVERITY_ORDER.map(s => <SeverityChip key={s} value={s} />)}
          </Row>
          <Row label="Dots">
            {SEVERITY_ORDER.map(s => (
              <span key={s} className="inline-flex items-center gap-1.5 mr-3 text-caption text-ink-2">
                <SeverityDot value={s} />{s}
              </span>
            ))}
          </Row>
        </Section>

        <Section title="Severity — grayscale">
          <p className="text-caption text-ink-muted mb-2">
            high and critical share a hue. Fill and glyph carry the distinction here.
          </p>
          <div style={{ filter: 'grayscale(1)' }}>
            <Row label="Chips">
              {SEVERITY_ORDER.map(s => <SeverityChip key={s} value={s} />)}
            </Row>
          </div>
        </Section>

        <Section title="Status">
          <Row label="Chips">
            {STATUS_ORDER.map(s => <StatusChip key={s} value={s} />)}
          </Row>
        </Section>

        <Section title="Type scale">
          <div className="space-y-1.5">
            <p className="text-display text-ink">Display 28 — analytics figures</p>
            <p className="text-heading text-ink">Heading 15 — section titles</p>
            <p className="text-body text-ink">Body 14 — incident descriptions and form fields</p>
            <p className="text-caption text-ink-2">Caption 13 — timestamps, metadata</p>
            <p className="text-label uppercase text-ink-muted">Label 11 — column headers</p>
          </div>
        </Section>

        <Section title="Ink on each surface">
          {['bg-background', 'bg-surface', 'bg-raised'].map(bg => (
            <div key={bg} className={`${bg} border border-border rounded p-3 mb-2 flex gap-4`}>
              <span className="text-body text-ink">{bg}</span>
              <span className="text-body text-ink-2">secondary</span>
              <span className="text-body text-ink-muted">muted</span>
            </div>
          ))}
        </Section>

        <Section title="Buttons">
          <Row label="Variants">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
          </Row>
          <Row label="Radius">
            <span className="px-3 py-1.5 bg-raised border border-border rounded text-caption text-ink-2">
              One radius: 4px
            </span>
          </Row>
        </Section>
      </div>
    </div>
  )
}
