import { useId, useState } from 'react'
import { MapPin, TriangleAlert, CircleCheck } from 'lucide-react'

import { usePlaces } from '../../data/queries'
import { cn } from '../../lib/cn'
import { INPUT_CLASS } from './fieldStyles'
import { searchPlaces } from './placeSearch'
import { PlaceOptions } from './PlaceOptions'

const MAX_RESULTS = 8

export function PlacePicker({ selected, onSelect }) {
  const { data, isPending, isError, error } = usePlaces()
  const places = data?.places ?? []

  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const listId = useId()

  const matches = searchPlaces(places, query, MAX_RESULTS)
  const showList = open && !isPending && !isError
  const active = matches[activeIndex]

  const commit = (place) => {
    setQuery(place.name)
    setOpen(false)
    onSelect(place)
  }

  const handleChange = (event) => {
    setQuery(event.target.value)
    setOpen(true)
    setActiveIndex(0)
    // Typing invalidates any committed place: the text no longer corresponds
    // to a real one, so the form must not be submittable until it does again.
    onSelect(null)
  }

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      // Only claim Escape when there is a list to dismiss. The slide-over
      // listens for Escape on the document, so without stopping propagation
      // one press would close the dropdown and the whole form with it. With
      // the list already closed the event is left alone, so a second press
      // closes the form — which is what it should do.
      if (open) {
        event.stopPropagation()
        setOpen(false)
      }
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!open) {
        setOpen(true)
        setActiveIndex(0)
        return
      }
      if (matches.length === 0) return
      const step = event.key === 'ArrowDown' ? 1 : -1
      setActiveIndex((i) => (i + step + matches.length) % matches.length)
      return
    }
    if (event.key === 'Enter' && open && active) {
      // Only swallow Enter when there is something to choose. With the list
      // closed it falls through and submits the form, as a form should.
      event.preventDefault()
      commit(active)
      return
    }
    if (event.key === 'Tab') setOpen(false)
  }

  return (
    <div className="relative">
      <input
        id="location"
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active ? `${listId}-${active.id}` : undefined}
        autoComplete="off"
        value={query}
        disabled={isPending || isError}
        placeholder={isPending ? 'Loading places…' : 'Search by place or district…'}
        onChange={handleChange}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={handleKeyDown}
        className={cn(INPUT_CLASS, selected && 'border-state-resolved/50')}
      />

      {showList && (
        <PlaceOptions
          listId={listId}
          matches={matches}
          activeIndex={activeIndex}
          query={query}
          onHover={setActiveIndex}
          onPick={commit}
        />
      )}

      {isError && (
        <p role="alert" className="mt-1.5 flex items-start gap-1.5 text-caption text-sev-high">
          <TriangleAlert size={12} className="shrink-0 mt-0.5" aria-hidden="true" />
          Could not load places — {error?.message || 'the server did not respond.'}
        </p>
      )}
    </div>
  )
}

export function PlaceHint({ selected }) {
  if (!selected) {
    return (
      <span className="flex items-center gap-1">
        <MapPin size={11} aria-hidden="true" />
        Choose a place from the list — typed text on its own will not be accepted
      </span>
    )
  }
  return (
    <span className="flex items-center gap-1 text-state-resolved">
      <CircleCheck size={11} aria-hidden="true" />
      {selected.district} · pinned at {selected.x}, {selected.y}
    </span>
  )
}
