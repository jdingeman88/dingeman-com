import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  name: "dingeman-homepage",
  description:
    "Domain assistant for editing the personal dingeman.com homepage and proposing GitHub commits. Live publish is Vercel after merge — not GoDaddy.",
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
});
