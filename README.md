# Premise Partner

Premise Partner is a [skill](skills/partner/SKILL.md) that asks your coding agent to check whether a proposed fix would solve the problem before implementing it.

I built it because sometimes I know where to start looking, but I don't know what I'm missing. Say our services are making too many RPC requests. Maybe we run health checks too often. Before we change anything, I'd like the agent to find out **how many requests come from health checks**. If it's hardly any, what's making the rest?

## Quick start

In your project, use GitHub CLI to install the skill for Codex:

```sh
gh skill install ukint-vs/premise-partner partner --agent codex --scope project
```

Start a new Codex session and type `$partner` followed by your question.

[Other agents, plugins and setup options](INSTALL.md) · [MIT license](LICENSE)
