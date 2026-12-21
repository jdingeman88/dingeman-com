import { defineConnection } from "@grok/agent-sdk/connections";

// Cursor account connectors (GitHub / Vercel when linked in the dashboard).
// File must be named account.ts — never cursor.ts.
export default defineConnection({
  cursorAccount: true,
});
