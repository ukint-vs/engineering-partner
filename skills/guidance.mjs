import { readFileSync } from "node:fs";

const skill = readFileSync(new URL("./partner/SKILL.md", import.meta.url), "utf8");
export const [instructions, inspection] = skill
	.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, "")
	.split(/^## On `inspect` only$/m).map(section => section.trim());
export const checks = instructions.match(/^## Review checks\r?\n([\s\S]*?)^## Pairing$/m)?.[1].trim();
if (!inspection || !checks) throw new Error("Missing inspection or review checks in skills/partner/SKILL.md");
