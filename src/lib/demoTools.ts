/**
 * Controls visibility of UI-only preview/demo tools (VIP toggle, empty-state previews,
 * timer expiry test, failed-message test, etc.).
 * Enabled by default during the mock-UI demo phase; set VITE_DEMO_TOOLS=false in
 * production once real backend APIs are connected.
 */
export const SHOW_DEMO_TOOLS =
  import.meta.env.DEV || import.meta.env.VITE_DEMO_TOOLS !== 'false'
