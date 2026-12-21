# dingeman.com

Personal homepage for John Dingeman — collecting, Detroit Tigers cards, and useful hobby links. TigerVault stays featured as the product CTA at [tigervaultpro.dingeman.com](https://tigervaultpro.dingeman.com).

## Stack

- Next.js site (this repo root)
- Editable copy: `content/homepage.json`
- Agent SDK bot: `./dingeman-homepage` (playground + HTTP; proposes commits)
- Publish path: GitHub → Vercel (see `docs/PUBLISH.md`)

## Develop

```bash
npm install
npm run dev
```

## Agent SDK bot

```bash
cd dingeman-homepage
npm install
npx --yes "@grok/agent-sdk@0.8.5" validate --dir .
npx --yes "@grok/agent-sdk@0.8.5" serve --dir . --mode single --dev
# playground: http://127.0.0.1:3000/playground
```

Hosted deploy of the bot is separate from dingeman.com production. Ask before deploying the agent with `cursor-agent-sdk-deploy_agent`.

## Constraints

- Do not cut over apex DNS or promote production unless John asks.
- Do not mutate TigerVault cards/images/data from this repo.
