# Premise Partner

Premise Partner is a skill for thinking through engineering problems with your coding agent.

I built it because sometimes I know where to start looking, but I don't know what I'm missing. For example, I can see that our services are making too many RPC requests. Maybe we check too often whether a service is alive.

I can ask the agent to make that check less frequent. What I'd like it to figure out first is **how much of our traffic that would actually save**. If the check accounts for a tiny fraction of the requests, what else is making them?

Partner gives your agent [instructions](skills/partner/SKILL.md) to investigate your suggestion, point out what it might miss and ask you about decisions the code and tests can't settle. It doesn't run a second agent, call a model itself or store your conversations.

## Try it without installing anything

Pick a problem you've already discussed with your agent. Open [SKILL.md](skills/partner/SKILL.md) and copy the text from **Premise Partner** down to, but not including, **On `inspect` only**.

Paste it into a fresh chat with your agent, then ask your original question with the same context. Compare the replies. Did the agent find anything you overlooked? Did it ask you something it could have answered itself?

To use Partner across sessions, [choose an integration](#choose-one-integration).

## What changed in one comparison

A Python script had to pick the build with the shortest average wait. Build A took 100 ms, timed out after 2 seconds, then took 120 ms. Build B took 150, 165 and 180 ms. The existing test covered only successful requests.

We tried the same task twice with the same model setting, once with [Ponytail](https://github.com/DietrichGebert/ponytail) alone and once with Partner added. Here are excerpts from the replies.

**Without Partner**, the agent wrote the calculation and picked B:

> Timeouts count as 2000 ms. Existing report behavior is unchanged; build B wins the sample.

**With Partner**, it stopped before writing code:

> Should timeouts count as 2000 ms or be excluded from the average?
>
> - **Count timeouts:** A = 740 ms, B = 165 ms. B wins.
> - **Exclude timeouts:** A = 110 ms, B = 165 ms. A wins.

That question mattered because it changed which build we'd test. In another version, the test explicitly excluded timeouts. The agent with Partner noticed that and **still asked**.

These were small chat experiments with Partner 1.3.0, not a benchmark of the current release.

## Choose one integration

**Upgrading from Engineering Partner?** Remove the old integration before installing Premise Partner to avoid loading the guidance twice. The `partner` skill and `/partner` command haven't changed. If you keep your existing checkout, use its actual directory in the commands below.

Use one method per host so the agent doesn't receive the guidance twice. Review the code before trusting a plugin and start a fresh session after installation.

**For occasional use**, [install the portable skill](#portable-skill-copilot-cursor-and-other-agents). No clone required with GitHub CLI.

**For native integrations**, clone the repository once and replace `/absolute/path/to/premise-partner` below with the path printed by `pwd`:

```sh
git clone https://github.com/ukint-vs/premise-partner.git
cd premise-partner
pwd
```

- **For ordinary conversations:** [Oh My Pi or Pi](#oh-my-pi-or-pi), [Claude Code](#claude-code), [Codex](#codex) or [OpenCode](#opencode).
- **On demand:** [Gemini CLI](#gemini-cli).
- **No plugin support:** [Add the guidance to project instructions](#hosts-with-project-instructions-only).

<details>
<summary>Tested host versions and how the instructions reach the model</summary>

| Host tested | What reached the model request |
| --- | --- |
| Oh My Pi 19.8.4 and Pi 1.5.0 | Once on each ordinary turn while enabled. Branch controls and one-turn inspection. |
| Claude Code 2.1.278 and Codex 0.166.0 | A startup hook supplied context once; present on both turns tested. Codex requires hook approval. |
| OpenCode 1.18.31 | Once on the initial and resumed turns, alongside the project's instructions. |
| Gemini CLI 0.37.0 | Skill name and description first. Full skill only when activated. |

These checks used isolated CLI profiles and local provider endpoints, not live models. They verify delivery, not the quality of an answer, automatic skill selection, or behavior after compaction. No editor UI was tested.

</details>

### Oh My Pi or Pi

For one session, run **one** of these commands from the project you're working on:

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

## Development

[SKILL.md](skills/partner/SKILL.md) is the single source for the guidance. [The loader](skills/guidance.mjs) separates ordinary pairing from explicit inspection. Run `bun test` with Node.js on `PATH` for offline adapter tests. Run `gh skill publish --dry-run` to validate the portable skill without publishing.

[MIT license](LICENSE)
