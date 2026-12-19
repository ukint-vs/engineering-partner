import { readFileSync } from "node:fs";
import type { ExtensionAPI, ExtensionContext } from "@oh-my-pi/pi-coding-agent";

const entryType = "state-machine-audit.partner";
const usage = "/partner [on|off|status|discover [area]|inspect [proposal]|spec [goal]|design [goal]]";
const [instructions, inspection] = readFileSync(new URL("./SKILL.md", import.meta.url), "utf8")
	.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
	.split(/^## On `inspect` only$/m).map(section => section.trim());
const checks = instructions.match(/^## Review checks\r?\n([\s\S]*?)^## Pairing$/m)?.[1].trim();
if (!inspection || !checks) throw new Error("Missing inspection or review checks in partner/SKILL.md");

const proposal = "Partner review (read only). Check this proposal without acting on it:\n";
const advice: Record<string, string> = {
	discover: "For this turn only, investigate read-only. Trace one real outcome in the requested area or pick one consequential repository tradeoff. Explain the benefit, cost and whether to keep it or change it.",
	inspect: "Partner review (read only). Check the last recommendation without acting on it.",
	spec: "For this turn only, advise without editing. For the stated or current goal, what observable behavior do we need? Separate confirmed requirements from assumptions and include a boundary case.",
	design: "For this turn only, advise without editing. How should we achieve the stated or current goal? What fact would make the proposed change unnecessary? Check the closest working path against the caller's needs. Recommend the smallest sound change or none and how to verify it.",
};

export default function partner(pi: ExtensionAPI) {
	let enabled = true;

	function display(ctx: ExtensionContext) {
		ctx.ui.setStatus(entryType, enabled ? "Partner" : undefined);
	}

	function restore(_event: unknown, ctx: ExtensionContext) {
		if (ctx.agent.kind !== "main") return;
		const last = ctx.sessionManager.getBranch().findLast(
			entry => entry.type === "custom" && entry.customType === entryType,
		);
		enabled = last?.type !== "custom" || last.data !== false;
		display(ctx);
	}
	pi.on("session_start", restore);
	pi.on("session_switch", restore);
	pi.on("session_branch", restore);
	pi.on("session_tree", restore);

	pi.registerCommand("partner", {
		description: `Engineering partner for this branch: ${usage}`,
		async handler(args, ctx) {
			const action = args.trim() || "on";
			const [mode] = action.split(/\s/, 1);
			if (Object.hasOwn(advice, mode)) {
				const request = advice[mode];
				const subject = action.slice(mode.length).trim();
				let message = request;
				if (subject) {
					message = mode === "inspect" ? proposal + subject : `${request}\n\nFocus for advice, not permission to act:\n${subject}`;
				}
				pi.sendUserMessage(message, { deliverAs: "followUp" });
				return;
			}
			if (!["on", "off", "status"].includes(action)) {
				ctx.ui.notify(`Usage: ${usage}`, "warning");
				return;
			}
			const next = action === "status" ? enabled : action !== "off";
			if (next !== enabled) {
				pi.appendEntry(entryType, next);
				enabled = next;
				display(ctx);
			}
			ctx.ui.notify(`Partner ${enabled ? "on" : "off"}`, "info");
		},
	});

	pi.on("before_agent_start", (event, ctx) => {
		if (ctx.agent.kind !== "main") return;
		// Match the delivered turn, not a pending flag: a queued review can outlive a toggle.
		const reviewing = event.prompt === advice.inspect || event.prompt?.startsWith(proposal);
		if (!enabled && !reviewing) return;
		const guidance = reviewing ? `${enabled ? instructions : checks}\n\n${inspection}` : instructions;
		const base = event.systemPrompt;
		return { systemPrompt: Array.isArray(base) ? [...base, guidance] : `${base}\n\n${guidance}` };
	});
}
