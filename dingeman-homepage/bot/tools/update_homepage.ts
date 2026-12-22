import { writeFile } from "node:fs/promises";
import path from "node:path";
import { defineTool } from "@grok/agent-sdk/tools";
import * as z from "zod/v4";
import { homepageContentPath } from "../lib/paths";

const resourceSchema = z.object({
  name: z.string().min(1),
  blurb: z.string().min(1),
  href: z.string().url(),
  group: z.string().min(1),
});

const homepageSchema = z.object({
  brand: z.string().min(1),
  tagline: z.string().min(1),
  heroSupport: z.string().min(1),
  about: z.object({
    title: z.string().min(1),
    body: z.string().min(1),
  }),
  story: z.object({
    kicker: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    quote: z.string().min(1),
    quoteBy: z.string().min(1),
    frontPage: z.object({
      src: z.string().min(1),
      alt: z.string().min(1),
      caption: z.string().min(1),
    }),
    video: z.object({
      src: z.string().min(1),
      poster: z.string().min(1),
      title: z.string().min(1),
      href: z.string().url(),
    }),
    links: z.array(resourceSchema).min(1),
  }),
  tigervault: z.object({
    kicker: z.string().min(1),
    title: z.string().min(1),
    body: z.string().min(1),
    note: z.string().min(1),
    href: z.string().url(),
    cta: z.string().min(1),
  }),
  resourcesTitle: z.string().min(1),
  resourcesIntro: z.string().min(1),
  resources: z.array(resourceSchema).min(1),
  footerNote: z.string().min(1),
});

export default defineTool({
  description:
    "Replace content/homepage.json with a full validated homepage content object.",
  effect: "write",
  execution: "server",
  inputSchema: z.object({
    content: homepageSchema,
  }),
  async execute({ content }) {
    const filePath = homepageContentPath();
    const body = `${JSON.stringify(content, null, 2)}\n`;
    await writeFile(filePath, body, "utf8");
    return {
      updated: true,
      path: path.relative(process.cwd(), filePath),
      resourceCount: content.resources.length,
      storyLinkCount: content.story.links.length,
      tigervaultHref: content.tigervault.href,
    };
  },
});
