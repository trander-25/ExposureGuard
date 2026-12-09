# Verified Vercel agent setup

Set up on 9 December 2026 following https://vercel.com/get-started.md.

| Item | Verified state |
|---|---|
| CLI | Vercel 68.9.0, installed globally; authenticated as vucongbale2002-4874 |
| Guidance | Nine standalone vercel-labs/agent-skills installed globally for Codex under ~/.agents/skills |
| Plugin fallback | Vercel's installer could not inspect the bundled Codex plugin interface; standalone skills were used instead of installing both |
| MCP | Shared https://mcp.vercel.com endpoint added to user-wide Codex configuration and OAuth authenticated |
| MCP checks | search_vercel_documentation and authenticated list_teams succeeded |
| Reload | New MCP tools appeared in this chat without restart; installed skills are available on subsequent turns |
| Project | exposure-guard in tranders-projects, Node 24, Next.js |
| Git | trander-25/ExposureGuard connected after owner authorized repository access |
| Deployment | Production frontend; fixed Render API origin; provider credentials remain on Render |

The Vercel plugin installer, CLI login, MCP OAuth, project linking and GitHub repository access are distinct operations. No stored credential values are documented here.
