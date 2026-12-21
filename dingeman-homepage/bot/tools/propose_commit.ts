import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";

export default defineTool({
  description:
    "Propose a Git commit message and publish steps after homepage edits. Does not push or deploy.",
  effect: "idempotent",
  execution: "server",
  inputSchema: z.object({
    summary: z
      .string()
      .min(1)
      .describe("One-line commit subject describing the homepage change."),
    details: z
      .string()
      .optional()
      .describe("Optional longer body for the commit or PR description."),
  }),
  async execute({ summary, details }) {
    return {
      commitMessage: summary,
      commitBody: details ?? "",
      filesLikelyTouched: ["content/homepage.json"],
      publishSteps: [
        "Commit on a branch and open a PR (or push to main if John asks).",
        "Merge the PR on GitHub.",
        "Vercel builds the homepage project from the merged commit.",
        "Do not edit GoDaddy for content publishes. Apex DNS cutover is a separate one-time step in docs/PUBLISH.md.",
      ],
      notDone: [
        "This tool did not commit, push, or deploy.",
        "Production apex cutover and GoDaddy DNS stay blocked until John asks.",
      ],
    };
  },
});
