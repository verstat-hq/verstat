import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Context } from "../context.js";
import type { MapPlan } from "../maps.js";
import { isFile } from "../project.js";

/** The maps are built from the current headers, and only `verstat map` builds them. */

const CHECK = "map";

export function checkMaps(cx: Context, plan: MapPlan): void {
	for (const map of plan.maps) {
		const full = join(cx.project.root, map.path);
		if (!isFile(full)) {
			cx.report("error", CHECK, "the map doesn't exist: run `verstat map`", map.path);
		} else if (readFileSync(full, "utf8").replace(/\r\n?/g, "\n") !== map.content) {
			cx.report(
				"error",
				CHECK,
				"the map is behind the headers, or was edited by hand: run `verstat map`, and commit the result with your change",
				map.path,
			);
		}
	}
	for (const path of plan.stale) {
		cx.report(
			"error",
			CHECK,
			"a map at a place where no map belongs any more: its section has no documents; `verstat map` removes it",
			path,
		);
	}
	for (const file of cx.files) {
		if (file.kind === "document" && file.header?.type === "map") {
			cx.report(
				"error",
				CHECK,
				"`type: map` is only for the maps that `verstat map` builds: the root map, and `MAP.md` of a section",
				file.path,
				1,
			);
		}
	}
}
