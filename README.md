# Premise Partner

Premise Partner helps a coding agent check whether a proposed fix solves the problem you actually have. Start with what you've noticed. You don't need to pick a workflow or write a detailed prompt.

> Our dashboard gets slower every time we add a widget. Should we cache the API response?

A useful first step is to check how many requests one page load makes. If ten widgets fetch the same data ten times, sharing one in-flight request might be enough. If the browser already makes one request, the next question is where the page spends its time.

Partner asks the agent to check the code, challenge a proposal with a concrete example when it matters, and leave settled decisions alone. It doesn't run a second agent, call a model itself, or keep its own conversation history.

## Choose one integration

**Upgrading from Engineering Partner?** Remove the old integration before installing Premise Partner to avoid loading the guidance twice. The `partner` skill and `/partner` command haven't changed. If you keep your existing checkout, use its actual directory in the commands below.

For **ordinary conversations**, use a native integration below. For **occasional use**, install the [portable skill](skills/partner/SKILL.md) instead. Don't install both in the same host: the agent could receive the guidance twice. Review code before trusting a plugin. Start a fresh session after installation.

| Host tested | What reached the model request |
| --- | --- |
| Oh My Pi 19.8.4 and Pi 1.5.0 | Once on each ordinary turn while enabled. Branch controls and one-turn inspection. |
| Claude Code 2.1.278 and Codex 0.166.0 | A startup hook supplied context once; present on both turns tested. Codex requires hook approval. |
| OpenCode 1.18.31 | Once on the initial and resumed turns, alongside the project's instructions. |
| Gemini CLI 0.37.0 | Skill name and description first. Full skill only when activated. |

These checks used isolated CLI profiles and local provider endpoints, not live models. They verify delivery, not the quality of an answer, automatic skill selection, or behavior after compaction. No editor UI was tested.

### Oh My Pi or Pi

Clone this repository. For one session, run **one** of these commands from the project you're working on:

```sh
omp -e /absolute/path/to/premise-partner/pi.ts
pi -e /absolute/path/to/premise-partner/pi.ts
```

Look for **Premise Partner** in the status line. It's on by default. OMP limits the extension to the main agent. For persistent use, keep the checkout in a trusted location and choose the matching command:

| Host | Install | Remove |
| --- | --- | --- |
| Oh My Pi | `omp plugin link /absolute/path/to/premise-partner` | `omp plugin uninstall @ukint-vs/premise-partner` |
| Pi | `pi install /absolute/path/to/premise-partner` | `pi remove /absolute/path/to/premise-partner` |

For an existing OMP link, uninstall the old package name (`@ukint-vs/engineering-partner` or `omp-engineering-partner`) before linking the new one. Restart after changing the installation.

| Optional Pi / OMP command | Purpose |
| --- | --- |
| `/partner status` | Check the current branch. |
| `/partner off` or `/partner on` | Disable or enable guidance on subsequent turns on this branch. |
| `/partner discover [area]` | Trace one outcome and explain a tradeoff. |
| `/partner inspect [proposal]` | Check a proposal or the last recommendation against an alternative. |
| `/partner spec [goal]` | Clarify expected behavior and a boundary case. |
| `/partner design [goal]` | Compare approaches and suggest how to verify the choice. |

The last four commands request read-only advice for one turn, even when Partner is off. They don't change the branch setting. Read-only guidance is **not a permissions sandbox**. Turning Partner off doesn't erase history or cancel queued requests.

### Claude Code

With Node.js on `PATH`, add the checkout as a local marketplace:

```sh
claude plugin marketplace add /absolute/path/to/premise-partner
claude plugin install premise-partner@premise-partner
```

### Codex

With Node.js on `PATH`:

```sh
codex plugin marketplace add /absolute/path/to/premise-partner
codex plugin add premise-partner@premise-partner
```

Open `/hooks`, review the [startup hook](skills/hooks/session-start.mjs) and trust it if you agree. **Installation alone doesn't activate an untrusted hook.** Start a new session. Both marketplaces use the repository root, not the `skills/` subdirectory.

### OpenCode

Add the checkout to the `plugin` array in `opencode.json`, keeping existing entries:

```json
{ "plugin": ["/absolute/path/to/premise-partner"] }
```

This uses OpenCode's experimental system-prompt transform. Remove that entry to disable it.

### Gemini CLI

```sh
gemini extensions install /absolute/path/to/premise-partner
```

Review the prompts. Ask Gemini to use the `partner` skill, or let it decide. This extension is not always on.

### Portable skill: Copilot, Cursor and other agents

With a GitHub CLI that supports `gh skill`, run this in the destination project. Replace `cursor` with `github-copilot`, `codex`, `claude-code` or another target from `gh skill install --help`.

```sh
gh skill install ukint-vs/premise-partner partner --agent cursor --scope project
```

Alternatively, copy [skills/partner/](skills/partner/) into the host's skills directory and retain the [MIT license](LICENSE). For example, use `.agents/skills/partner/SKILL.md` for Codex or `.claude/skills/partner/SKILL.md` for Claude Code. Invoke `$partner` in Codex or `/partner` in Claude Code with a question. Selection without an explicit request depends on the host.

GitHub CLI 2.107.0 installed the skill from a local checkout for Copilot, Cursor, Claude Code, Codex, Gemini CLI, OpenCode, Pi and the universal target. This checks placement and content, not execution in each client or access to a remote repository.

### Hosts with project instructions only

From this checkout, print the ordinary guidance without skill metadata or the one-turn inspection section:

```sh
node --input-type=module -e "import { instructions } from './skills/guidance.mjs'; console.log(instructions)"
```

Review and merge the output into the project's existing instructions (for example, `AGENTS.md` or `.github/copilot-instructions.md`). Don't overwrite existing rules. This is a snapshot, not a live link.

## What should the agent ask you?

> Fix the CSV importer so it skips blank lines. You pick the parser option.

The agent can choose the parser option. Whether a line containing only `,` should be discarded or imported as two empty fields is a different decision. If the importer’s contract or tests settle that question, the agent should follow them. Otherwise, it should show you both outcomes and ask which one you want.

## Development

[SKILL.md](skills/partner/SKILL.md) is the single source for the guidance. [The loader](skills/guidance.mjs) separates ordinary pairing from explicit inspection. Run `bun test` with Node.js on `PATH` for offline adapter tests. Run `gh skill publish --dry-run` to validate the portable skill without publishing.

[MIT license](LICENSE)
