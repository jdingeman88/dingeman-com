---
name: edit-homepage
description: >-
  Edit dingeman.com homepage copy, CTAs, and resource links via
  content/homepage.json, then propose a Git commit for Vercel publish.
---

# Edit homepage

Use when John asks to change dingeman.com copy, CTAs, or resource links.

1. Call `read_homepage`.
2. Apply the requested edits in a full JSON object (keep TigerVault CTA URL
   `https://tigervaultpro.dingeman.com` unless John changes it).
3. Call `update_homepage` with that object.
4. Call `propose_commit` with a clear subject line.
5. Tell John: merge on GitHub → Vercel publishes; GoDaddy is DNS-only later.
