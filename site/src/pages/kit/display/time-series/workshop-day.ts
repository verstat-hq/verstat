/**
 * The data of the stand of the chart: a made-up day of the sensors of a workshop, a point every
 * five minutes.
 *
 * A series is a formula of the number of the point: no `Math.random`, no time of the device. The
 * day is fixed, so the chart is the same every time the page opens.
 */

/** The start of the day of the series, Unix seconds: June 1, 2026, 00:00 UTC. */
const DAY_START = Date.UTC(2026, 5, 1) / 1000;
/** The step between the points, seconds. */
const STEP = 300;
const POINTS = 288;

/** A span of the series by the numbers of its points: `from` is in it, `to` isn't. */
export interface PointSpan {
	from: number;
	to: number;
}

/** The sensor was silent: the values of these points are `null`. */
export const OFFLINE: PointSpan = { from: 60, to: 72 };
/** The warmest hours of the day. */
export const HOT_HOURS: PointSpan = { from: 144, to: 192 };
/** The workshop is open: the machines and the soldering stations are on. */
export const OPEN_HOURS: PointSpan = { from: 72, to: 180 };

export interface WorkshopDay {
	/** The moments of the points, Unix seconds, ascending. */
	time: number[];
	/** The temperature in the workshop, °C: the mean over an interval and the spread inside it. */
	workshop: number[];
	workshopMin: number[];
	workshopMax: number[];
	/** The temperature in the storage, °C. */
	storage: number[];
	/** The humidity in the workshop, %. */
	humidity: number[];
	/** The power drawn, W. */
	power: number[];
}

/** A number 0…1 of the number of the point and of the series: a formula, not a generator with a state. */
function noise(index: number, series: number): number {
	let t = (Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(series + 1, 0x85ebca6b)) >>> 0;
	t = Math.imul(t ^ (t >>> 15), t | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** The wave of the day, −1…1, with its peak at 14:00 UTC. */
function wave(index: number): number {
	return Math.sin(2 * Math.PI * (index / POINTS - 8 / 24));
}

const round = (value: number): number => Math.round(value * 10) / 10;

function buildDay(): WorkshopDay {
	const day: WorkshopDay = {
		time: [],
		workshop: [],
		workshopMin: [],
		workshopMax: [],
		storage: [],
		humidity: [],
		power: [],
	};
	for (let i = 0; i < POINTS; i++) {
		const workshop = 21.5 + 2.5 * wave(i) + (noise(i, 0) - 0.5) * 0.6;
		const spread = 0.3 + noise(i, 1) * 0.6;
		const open = i >= OPEN_HOURS.from && i < OPEN_HOURS.to;
		day.time.push(DAY_START + i * STEP);
		day.workshop.push(round(workshop));
		day.workshopMin.push(round(workshop - spread));
		day.workshopMax.push(round(workshop + spread));
		// The storage warms up and cools down an hour later than the workshop.
		day.storage.push(round(17 + 1.2 * wave(i - 12) + (noise(i, 2) - 0.5) * 0.4));
		day.humidity.push(round(47 - 9 * wave(i) + (noise(i, 3) - 0.5) * 3));
		day.power.push(Math.round(open ? 1200 + noise(i, 4) * 500 : 120 + noise(i, 4) * 40));
	}
	return day;
}

export const WORKSHOP_DAY: WorkshopDay = buildDay();

/** The moment of the point with this number, Unix seconds. A number past the end of the series is the moment right after the last point. */
export function momentAt(index: number): number {
	return DAY_START + index * STEP;
}

/** The same series with a gap: the points when the sensor was silent are `null`. */
export function withGap(values: readonly number[]): (number | null)[] {
	return values.map((value, index) => (index >= OFFLINE.from && index < OFFLINE.to ? null : value));
}
