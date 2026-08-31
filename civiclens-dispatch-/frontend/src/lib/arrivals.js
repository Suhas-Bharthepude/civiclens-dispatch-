/* Deciding which markers are "new" is the whole difficulty here, so the rule
   lives in one pure function that can be reasoned about and tested directly.

   Three cases have to be told apart:

   - The first load. Every incident already on the map is pre-existing, however
     recently it was created. Seeding the seen-set on the first pass and
     returning nothing is what stops forty markers flaring at once.
   - A re-render. Selecting a marker, panning, a severity update arriving —
     none of these change the id set, so the diff is empty and nothing flares.
   - A genuine arrival. An id appears that was not in the seen-set, which only
     happens when the socket patches a new incident into the cache.

   `seen` of null means "nothing observed yet", which is distinct from an empty
   set: the latter is a real, loaded, empty map where the next arrival should
   flare. */
export function diffArrivals(seen, currentIds) {
  if (seen === null) {
    return { seen: new Set(currentIds), arrived: [] }
  }

  const arrived = currentIds.filter((id) => !seen.has(id))
  if (arrived.length === 0) {
    return { seen, arrived }
  }

  const next = new Set(seen)
  arrived.forEach((id) => next.add(id))
  return { seen: next, arrived }
}
