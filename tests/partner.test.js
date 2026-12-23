import { expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import opencode from "../opencode.mjs";
import partner from "../pi.ts";

test("session and OpenCode hooks preserve normal guidance without forcing inspection", async () => {
	const hook = fileURLToPath(new URL("../skills/hooks/session-start.mjs", import.meta.url));
	const result = JSON.parse(execFileSync("node", [hook], { encoding: "utf8" }));
	const { hookEventName, additionalContext } = result.hookSpecificOutput;
	expect(hookEventName).toBe("SessionStart");
	expect(additionalContext).toContain("## Pairing");
	expect(additionalContext).not.toContain("For this turn, inspect");

	const transform = (await opencode.server())["experimental.chat.system.transform"];
	const output = { system: ["Project instructions"] };
	await transform({}, output);
	await transform({}, output);
	expect(output.system).toEqual(["Project instructions", additionalContext]);
});

test("Partner follows the active branch, not the previous chat or a subagent", async () => {
	const hooks = new Map();
	const messages = [];
	let branch = [];
	let status;
	let command;
	partner({
		on: (name, handler) => hooks.set(name, handler),
		registerCommand: (name, { handler }) => { if (name === "partner") command = handler; },
		appendEntry: (customType, data) => branch.push({ type: "custom", customType, data }),
		sendUserMessage: (text, options) => messages.push([text, options]),
	});
	const ctx = {
		agent: { kind: "main" },
		sessionManager: { getBranch: () => branch },
		ui: { setStatus: (_, text) => { status = text; }, notify() {} },
	};
	const fire = (event, systemPrompt, prompt) => hooks.get(event)({ systemPrompt, prompt }, ctx);
	const prompt = (base, text = "Hello") => fire("before_agent_start", base, text)?.systemPrompt;
	fire("session_start");
	expect(status).toBe("Premise Partner");
	const initial = prompt("base");
	expect(initial).toStartWith("base\n\n# Premise Partner");
	expect(messages).toEqual([]);
	expect(branch).toEqual([]);
	await command("off", ctx);
	const disabled = branch.slice();
	expect(prompt("base")).toBeUndefined();
	await command("inspect", ctx);
	const [bareReview, delivery] = messages.pop();
	expect(delivery).toEqual({ deliverAs: "followUp" });
	const [checks, pairing] = initial.split("## Review checks")[1].split("## Pairing");
	expect(checks.trim()).toBeTruthy();
	expect(bareReview).toContain("read only");
	expect(bareReview).not.toContain(checks.trim());
	const review = prompt("base", bareReview);
	expect(review).toContain(checks.trim());
	expect(review).not.toContain(pairing.trim());
	const inspection = review.split(checks.trim())[1].trim();
	expect(inspection).toContain("last recommendation");
	for (const action of ["discover", "spec", "design"]) {
		const goal = "Keep retries.\nNo extra workers.";
		await command(`${action} ${goal}`, ctx);
		const [request, options] = messages.pop();
		expect(request).toEndWith(goal);
		expect(options).toEqual(delivery);
		await command(action, ctx);
		const [bare] = messages.pop();
		expect(bare).toBeTruthy();
		expect(request).toStartWith(bare);
	}
	expect(branch).toEqual(disabled);
	expect(prompt("base")).toBeUndefined();
	await command("inspector", ctx);
	await command("designer", ctx);
	await command("special", ctx);
	await command("discovery", ctx);
	await command("on please", ctx);
	await command("constructor", ctx);
	expect(branch).toEqual(disabled);
	await command("", ctx);
	await command("status", ctx);
	await command("typo", ctx);
	expect(messages).toEqual([]);
	expect(status).toBe("Premise Partner");
	const on = branch.slice();
	const base = ["host", "other extension"];
	const combined = prompt(base);
	expect(combined.slice(0, 2)).toEqual(base);
	expect(combined[2]).toStartWith("# Premise Partner");
	expect(combined[2]).not.toContain(inspection.split("\n\n")[0]);
	const proposal = "Remove the queue.\nKeep retries.";
	await command(`inspect ${proposal}`, ctx);
	const [queued, options] = messages.pop();
	expect(options).toEqual(delivery);
	expect(queued).toContain("read only");
	expect(queued).toEndWith(proposal);
	expect(queued).not.toContain(checks.trim());
	expect(prompt(base, queued)).toEqual([...base, `${combined[2]}\n\n${inspection}`]);
	expect(prompt(base, `Explain this:\n${queued}`)).toEqual(combined);
	expect(branch).toEqual(on);
	expect(prompt(base)).toEqual(combined);
	expect(prompt("host")).toEqual(`host\n\n${combined[2]}`);
	ctx.agent.kind = "sub";
	expect(prompt(base)).toBeUndefined();
	expect(prompt(base, queued)).toBeUndefined();
	ctx.agent.kind = "main";
	await command("off", ctx);
	const off = branch;
	expect(prompt("base")).toBeUndefined();
	expect(prompt("base", queued)).toBe(review);
	expect(prompt("base")).toBeUndefined();
	branch = on;
	fire("session_branch");
	expect(prompt(base)).toEqual(combined);
	branch = off;
	fire("session_tree");
	expect(prompt(base)).toBeUndefined();
	await command("discover", ctx);
	expect(messages).toHaveLength(1);
	expect(messages[0][1]).toEqual(delivery);
	expect(prompt(base)).toBeUndefined();
	expect(status).toBeUndefined();
	branch = [];
	fire("session_switch");
	expect(status).toBe("Premise Partner");
	expect(prompt("base")).toEqual(initial);
	branch = disabled;
	fire("session_start");
	expect(status).toBeUndefined();
	expect(prompt(base)).toBeUndefined();
	branch = on;
	fire("session_start");
	expect(prompt(base)).toEqual(combined);

	// Pi has no OMP agent descriptor and sends the system prompt as a string.
	delete ctx.agent;
	branch = disabled;
	fire("session_start");
	expect(prompt("host")).toBeUndefined();
	await command("on", ctx);
	expect(prompt("host")).toBe(`host\n\n${combined[2]}`);
});
