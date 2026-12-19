# Partner

Partner helps a coding agent check whether a proposed fix solves the problem you actually have. Use it as an [Oh My Pi](https://github.com/can1357/oh-my-pi) (OMP) extension or a [standalone skill](SKILL.md).

> Our dashboard gets slower every time we add a widget. Should we cache the API response?

A useful first step is to check how many requests one page load makes. If ten widgets fetch the same data ten times, sharing one in-flight request might be enough. If the browser already makes one request, the next question is where the page spends its time.

Partner asks the agent to check the code before choosing a solution, raise a concrete counterexample when it matters, and leave settled decisions alone. You can start with a symptom, change your mind, or ask for an implementation. No special commands required.

## Try it in one session

Clone this repository. From the project you want to work on, run:

```sh
omp --extension /absolute/path/to/omp-engineering-partner/omp.ts
```

Look for **Partner** in the status line. The extension is on by default for the main agent. It doesn't start a second agent or make its own network requests. No build or dependency installation is needed.

## What should it ask you?

> Fix the CSV importer so it skips blank lines. You pick the parser option.

The agent can choose the parser option. Whether a line containing only `,` should be discarded or imported as two empty fields is a different decision. If the importer’s contract or tests already settle that question, the agent should follow them. Otherwise, it should show you the two outcomes and ask which one you want.

## Keep it or remove it

Choose one way to load Partner:

- **Every project in OMP:** run `omp plugin link /absolute/path/to/omp-engineering-partner` and restart OMP. This loads the live checkout, so keep it in a trusted location. To remove it, run `omp plugin uninstall omp-engineering-partner` and restart.
- **Skill only:** copy [SKILL.md](SKILL.md) and [LICENSE](LICENSE) into a `partner/` directory in your host’s skills folder. In OMP, invoke `/skill:partner` with a question. Automatic skill selection depends on the host.

If you used `--extension` for one session, just omit it next time.

## Optional OMP commands

| Command | Purpose |
| --- | --- |
| `/partner status` | Show whether Partner is on for this conversation branch. |
| `/partner off` or `/partner on` | Disable or enable guidance for subsequent turns on this branch. |
| `/partner discover [area]` | Trace one outcome and explain a tradeoff. |
| `/partner inspect [proposal]` | Check a proposal or the last recommendation against an alternative. |
| `/partner spec [goal]` | Clarify expected behavior and a boundary case. |
| `/partner design [goal]` | Compare approaches and suggest how to verify the choice. |

The last four commands request a single read-only response, even when Partner is off. They don't change the branch setting. Read-only guidance is an instruction to the model, **not a permissions sandbox**. Turning Partner off doesn't clear history, cancel queued requests or disable a separately loaded skill.

## Development

[SKILL.md](SKILL.md) contains the shared guidance. [omp.ts](omp.ts) handles OMP commands and branch state. Run `bun test` from the repository root to exercise the extension offline.

## License

[MIT](LICENSE)
