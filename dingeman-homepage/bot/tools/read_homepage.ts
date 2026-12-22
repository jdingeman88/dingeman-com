import { readFile } from "node:fs/promises";
import path from "node:path";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { homepageContentPath } from "../lib/paths";

type HomepageLink = {
  name: string;
  blurb: string;
  href: string;
  group: string;
};

type HomepageJson = {
  brand: string;
  tagline: string;
  heroSupport: string;
  about: { title: string; body: string };
  story: {
    kicker: string;
    title: string;
    body: string;
    quote: string;
    quoteBy: string;
    frontPage: { src: string; alt: string; caption: string };
    video: { src: string; poster: string; title: string; href: string };
    links: HomepageLink[];
  };
  tigervault: {
    kicker: string;
    title: string;
    body: string;
    note: string;
    href: string;
    cta: string;
  };
  resourcesTitle: string;
  resourcesIntro: string;
  resources: HomepageLink[];
  footerNote: string;
};

export default defineTool({
  description:
    "Read the current dingeman.com homepage content from content/homepage.json.",
  effect: "read",
  execution: "server",
  inputSchema: z.object({}),
  async execute() {
    const filePath = homepageContentPath();
    const raw = await readFile(filePath, "utf8");
    const content = JSON.parse(raw) as HomepageJson;
    return {
      path: path.relative(process.cwd(), filePath),
      content,
    };
  },
});
