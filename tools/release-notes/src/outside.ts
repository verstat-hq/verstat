import { spawnSync } from "node:child_process";
import { setTimeout } from "node:timers/promises";
import type { Outside } from "./tag.ts";

/** npm and GitHub as the release asks them: the registry over HTTP, GitHub through `gh`. */
export function outside(root: string): Outside {
	return {
		async npmHas(name, version) {
			const { status } = await fetch(`https://registry.npmjs.org/${name}/${version}`, {
				method: "HEAD",
			});
			if (status === 200) return true;
			if (status === 404) return false;
			throw new Error(`npm answered ${status} when asked for ${name}@${version}`);
		},
		hasRelease(tag) {
			const { status, stderr } = gh(root, ["release", "view", tag, "--json", "tagName"]);
			if (status === 0) return true;
			if (stderr.trim() === "release not found") return false;
			throw new Error(`gh release view failed: ${stderr.trim()}`);
		},
		createRelease(tag, text) {
			const { status, stderr } = gh(
				root,
				["release", "create", tag, "--verify-tag", "--latest", "--title", tag, "--notes-file", "-"],
				text,
			);
			if (status !== 0) throw new Error(`gh release create failed: ${stderr.trim()}`);
		},
		pause: () => setTimeout(15_000),
	};
}

/** Runs `gh`, which finds the repository by the remote of the directory. */
function gh(cwd: string, args: readonly string[], input = "") {
	const { status, stderr, error } = spawnSync("gh", args, { cwd, input, encoding: "utf8" });
	if (error) throw error;
	return { status, stderr };
}
