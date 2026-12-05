import { connectGitHubCredentials } from "@vercel/connect/eve";
import { defaultGitHubAuth, githubChannel } from "eve/channels/github";

const REVIEWED_PR_ACTIONS = new Set(["opened", "reopened", "ready_for_review"]);

export default githubChannel({
  botName: "z-bot-agent",
  credentials: connectGitHubCredentials("github/z-bot"),

  onPullRequest(ctx, pr) {
    if (!REVIEWED_PR_ACTIONS.has(pr.action)) return null;
    if (ctx.sender.type === "Bot" || pr.raw.draft === true) return null;

    return {
      auth: defaultGitHubAuth(ctx),
      context: ["Review this pull request with the review-pr skill."],
    };
  },
});
