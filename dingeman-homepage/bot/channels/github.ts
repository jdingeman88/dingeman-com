import { defaultGitHubAuth, githubChannel } from "@grok/agent-sdk/channels/github";

export default githubChannel({
  botName: "dingeman-homepage",
  cursorAccount: {
    repos: ["jdingeman88/dingeman-com"],
    permissions: "pr-write",
  },
  onPullRequest: (ctx, pr) => {
    if (pr.draft) {
      return null;
    }
    if (pr.action !== "opened" && pr.action !== "ready_for_review") {
      return null;
    }
    return { auth: defaultGitHubAuth(ctx) };
  },
});
