# Publishing dingeman.com

## Roles

| Piece | Role |
| --- | --- |
| **GoDaddy** | Registrar + DNS only. Not the publish target for site content. |
| **GitHub** `jdingeman88/dingeman-com` | Source of truth for the homepage. |
| **Vercel** | Hosts the site after GitHub merges (new project, separate from TigerVault). |
| **TigerVault** | Stays on `tigervaultpro.dingeman.com` (existing Vercel project). Do not move it. |

Do **not** change apex DNS or promote production until John explicitly asks.

## Agent workflow (homepage edits)

1. Ask the `dingeman-homepage` Agent SDK bot (playground / HTTP) to update copy or links.
2. The bot edits `content/homepage.json` (and related site files if needed) and proposes a GitHub commit or PR.
3. Review and merge on GitHub.
4. Vercel builds from the merged branch. That is the live publish path — **not** GoDaddy File Manager / FTP.

Live publish is always: **merge → Vercel**. GoDaddy is never in the per-edit loop.

## Future apex cutover checklist (one-time, when John asks)

Keep nameservers at GoDaddy unless John chooses otherwise. Change only `@` / `www` for the new homepage project.

1. Create a Vercel project linked to `jdingeman88/dingeman-com` (team `dinger1` / same as TigerVault is fine).
2. In Vercel, add domains `dingeman.com` and `www.dingeman.com` to the **homepage** project.
3. In GoDaddy DNS for `dingeman.com`:
   - Update **A / ALIAS / CNAME** for `@` and `www` to Vercel’s recommended records.
   - **Leave** `tigervaultpro` CNAME pointing at TigerVault unchanged.
   - **Preserve MX** and any email-related records (SPF / TXT / DKIM). Do not delete Microsoft / secureserver mail records unless email is intentionally moved.
4. Wait for DNS propagation; verify `https://dingeman.com` serves this repo and `https://tigervaultpro.dingeman.com` still opens TigerVault.
5. Confirm email still sends/receives before deleting any old GoDaddy hosting files.

## Out of scope for agents

- Apex DNS edits at GoDaddy
- Production promote / cutover without John’s ask
- Mutations to TigerVault cards, images, scans, or collection data
