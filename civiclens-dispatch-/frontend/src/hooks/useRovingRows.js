import { useRef, useState } from 'react'

/* Roving tabindex over table rows: the list is one tab stop, and arrows move
   within it. Without this the only way to reach an incident was the mouse.

   The index is clamped during render rather than corrected in an effect —
   filtering can leave it past the end of the list, and fixing that from an
   effect costs an extra render pass every time the filter changes. */
export function useRovingRows(items, onActivate) {
  const [rawIndex, setRawIndex] = useState(0)
  const bodyRef = useRef(null)

  const activeIndex = Math.min(rawIndex, Math.max(0, items.length - 1))

  const moveTo = (index) => {
    const rows = bodyRef.current?.querySelectorAll('tr')
    if (!rows?.length) return
    const next = Math.max(0, Math.min(index, rows.length - 1))
    setRawIndex(next)
    rows[next].focus()
  }

  const onKeyDown = (event) => {
    switch (event.key) {
      case 'ArrowDown': event.preventDefault(); moveTo(activeIndex + 1); break
      case 'ArrowUp': event.preventDefault(); moveTo(activeIndex - 1); break
      case 'Home': event.preventDefault(); moveTo(0); break
      case 'End': event.preventDefault(); moveTo(items.length - 1); break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (items[activeIndex]) onActivate(items[activeIndex])
        break
      default:
    }
  }

  return { bodyRef, activeIndex, onKeyDown, setActiveIndex: setRawIndex }
}
