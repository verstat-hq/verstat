import type { TimeSeriesBand } from "@verstat/ui";

/** The run of a repaired fridge on the test bench: a night of its temperature and its power. */
export interface TestRun {
	time: number[];
	temperature: (number | null)[];
	min: (number | null)[];
	max: (number | null)[];
	power: (number | null)[];
	bands: TimeSeriesBand[];
}

const STEP = 5 * 60;

/** `hours` before `end`, a point in five minutes; the bench lost its link for half an hour. */
export function makeTestRun(end: number, hours: number): TestRun {
	const count = (hours * 3600) / STEP;
	const start = end - count * STEP;
	const run: TestRun = { time: [], temperature: [], min: [], max: [], power: [], bands: [] };
	const gap = [Math.round(count * 0.58), Math.round(count * 0.58) + 7] as const;

	for (let index = 0; index <= count; index++) {
		const time = start + index * STEP;
		const cycle = (index % 14) / 14;
		// It cools from the room down to its work, then goes up and down with the compressor.
		const cooling = 18 * Math.exp(-index / 11);
		const temperature = 3.6 + cooling + (cycle < 0.5 ? cycle : 1 - cycle) * 2.2;
		const isLost = index >= gap[0] && index <= gap[1];
		const noise = Math.sin(index * 12.9898) * 0.25;

		run.time.push(time);
		run.temperature.push(isLost ? null : temperature + noise);
		run.min.push(isLost ? null : temperature + noise - 0.5);
		run.max.push(isLost ? null : temperature + noise + 0.6);
		run.power.push(isLost ? null : index < 24 || cycle > 0.5 ? 92 + noise * 14 : 4);
	}

	const at = (index: number) => start + index * STEP;
	run.bands = [
		{ from: at(0), to: at(8), tone: "critical" },
		{ from: at(8), to: at(24), tone: "warning" },
		{ from: at(24), to: at(gap[0]), tone: "good" },
		{ from: at(gap[0]), to: at(gap[1]), tone: "muted" },
		{ from: at(gap[1]), to: end, tone: "good" },
	];
	return run;
}
