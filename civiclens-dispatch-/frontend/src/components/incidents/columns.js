/* Shared by the header row and the body row, which must stay in lockstep — a
   table-fixed layout silently misaligns if they drift.

   Widths were trimmed from their original allocation so description gets the
   room it was starved of: at 239px every row truncated. The rest is short,
   bounded content — an id, a chip, an age — and did not need the space. */
export const COLUMNS = [
  { label: 'Severity', className: 'pl-2 pr-1 w-[90px]' },
  { label: 'ID', className: 'px-1 w-[46px]' },
  { label: 'Type', className: 'px-1 w-[76px]' },
  { label: 'Description', className: 'px-1' },
  { label: 'Location', className: 'px-1 w-[104px]' },
  { label: 'Risk', className: 'px-1 w-[40px] text-right' },
  { label: 'Status', className: 'px-1 w-[78px]' },
  { label: 'Age', className: 'pl-1 pr-2 w-[44px] text-right' },
]
