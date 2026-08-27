import { SearchX } from 'lucide-react'

import { cn } from '../../lib/cn'

export function PlaceOptions({ listId, matches, activeIndex, query, onHover, onPick }) {
  return (
    // mousedown is suppressed so the input keeps focus and its onBlur does not
    // close the list out from under the click.
    <ul
      id={listId}
      role="listbox"
      onMouseDown={(event) => event.preventDefault()}
      className="absolute z-20 mt-1 w-full max-h-64 overflow-auto rounded border border-border-strong bg-surface shadow-lg"
    >
      {matches.map((place, index) => (
        <li
          key={place.id}
          id={`${listId}-${place.id}`}
          role="option"
          aria-selected={index === activeIndex}
          onMouseEnter={() => onHover(index)}
          onClick={() => onPick(place)}
          className={cn(
            'px-3 py-1.5 cursor-pointer',
            index === activeIndex ? 'bg-raised' : 'hover:bg-raised/60',
          )}
        >
          <div className="text-body text-ink">{place.name}</div>
          <div className="text-caption text-ink-muted">{place.district}</div>
        </li>
      ))}

      {matches.length === 0 && (
        <li className="px-3 py-3 flex items-start gap-2">
          <SearchX size={13} className="text-ink-muted shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-body text-ink-2">No place matches “{query.trim()}”</p>
            <p className="text-caption text-ink-muted mt-0.5">
              Incidents must be pinned to a known place, so try a district or a shorter search.
            </p>
          </div>
        </li>
      )}
    </ul>
  )
}
