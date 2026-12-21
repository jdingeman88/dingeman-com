import { defineEval } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  description: "Reads homepage content via read_homepage.",
  async test(t) {
    await t.send("Read the current homepage content with your tools.");
    t.succeeded();
    t.calledTool("read_homepage");
  },
});
