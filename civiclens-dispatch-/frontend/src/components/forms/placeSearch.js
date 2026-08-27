/* Ranked so the obvious answer is first and Enter is safe to press blind:
   a name that starts with what you typed beats one that merely contains it,
   and a name match beats a district match. Without the ranking, typing
   "iron" could highlight a place in some other district that happens to
   contain the string, and the keyboard user would commit it without looking. */
const RANK = { nameStarts: 0, nameContains: 1, districtStarts: 2, districtContains: 3 }

function rank(place, query) {
  const name = place.name.toLowerCase()
  const district = place.district.toLowerCase()
  if (name.startsWith(query)) return RANK.nameStarts
  if (name.includes(query)) return RANK.nameContains
  if (district.startsWith(query)) return RANK.districtStarts
  if (district.includes(query)) return RANK.districtContains
  return -1
}

export function searchPlaces(places, query, limit) {
  const q = query.trim().toLowerCase()
  if (!q) return places.slice(0, limit)

  return places
    .map((place) => [rank(place, q), place])
    .filter(([score]) => score >= 0)
    .sort((a, b) => a[0] - b[0] || a[1].name.localeCompare(b[1].name))
    .slice(0, limit)
    .map(([, place]) => place)
}
