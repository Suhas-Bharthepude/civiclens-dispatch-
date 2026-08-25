/* The seeded demo accounts. Both share a password; only the role differs, so
   choosing a role just swaps the username and the form stays submittable.

   Kept out of DemoAccess.jsx so that module exports only a component. */
export const DEMO_PASSWORD = 'demo1234'

export const DEMO_ROLES = [
  { username: 'dispatcher', label: 'Dispatcher', blurb: 'Triage, update and resolve incidents' },
  { username: 'admin', label: 'Admin', blurb: 'Everything a dispatcher can do, plus delete' },
]
