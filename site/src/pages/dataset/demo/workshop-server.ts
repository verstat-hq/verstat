import { type ApiClient, ApiError, type PlaceOf, type RequestOptions } from "@verstat/api-client";
import { type ApiResponse, ErrorCode } from "@verstat/contract";
import { useSyncExternalStore } from "react";
import type { Repair } from "../samples/models";
import { type WorkshopData, workshopData } from "./workshop-data";

/** Whose data they are. There is a workshop of every size, and each is another set of records. */
export interface WorkshopOwner {
	size: number;
}

/** One reading of the repairs: what was asked, and what came. */
export interface RepairsRead {
	query: unknown;
	returned: number;
	ms: number;
}

interface State {
	/** The workshop that the pages work with. */
	size: number;
	/** How long the server thinks. */
	delay: number;
	/** Nothing answers, as with no network. */
	isDown: boolean;
	reads: number;
	last: RepairsRead | null;
}

export const DEFAULT_SIZE = 2_000;
const START: State = { size: DEFAULT_SIZE, delay: 250, isDown: false, reads: 0, last: null };

/**
 * The server of the workshop, in the memory of the page: the site has no backend. For the package
 * it is an `ApiClient` as any other.
 */
class WorkshopServer implements ApiClient {
	private state = START;
	private readonly listeners = new Set<() => void>();
	private readonly workshops = new Map<number, WorkshopData>();

	get<T>(url: string, _query?: Record<string, unknown>, options?: RequestOptions) {
		return this.answer<T>(options, () => this.recordsOf(url));
	}

	query<T>(url: string, query?: unknown, options?: RequestOptions) {
		const startedAt = performance.now();
		return this.answer<T>(options, () => {
			const repairs = select(this.workshopOf(url).repairs, query as RepairsQuery);
			const ms = Math.round(performance.now() - startedAt);
			this.set({ reads: this.state.reads + 1, last: { query, returned: repairs.length, ms } });
			return repairs;
		});
	}

	post<T>(url: string): Promise<ApiResponse<T>> {
		return Promise.reject(new Error(`the demo has no POST ${url}`));
	}

	patch<T>(url: string): Promise<ApiResponse<T>> {
		return Promise.reject(new Error(`the demo has no PATCH ${url}`));
	}

	del<T>(url: string): Promise<ApiResponse<T>> {
		return Promise.reject(new Error(`the demo has no DELETE ${url}`));
	}

	/** The first settings again. */
	reset(): void {
		this.set(START);
	}

	set(patch: Partial<State>): void {
		this.state = { ...this.state, ...patch };
		for (const listener of this.listeners) listener();
	}

	readonly subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	readonly getState = (): State => this.state;

	/** `/api/workshops/<size>/<collection>`, and the identifier of a record after it. */
	private recordsOf(url: string): unknown {
		const [collection, id] = url.split("/").slice(4);
		const records = this.workshopOf(url)[collection as keyof WorkshopData];
		if (!id) return records;
		const record = records.find((it) => it.id === id);
		if (!record) throw new ApiError(ErrorCode.EntityNotFound, "no such record", 404);
		return record;
	}

	private workshopOf(url: string): WorkshopData {
		const size = Number(url.split("/")[3]);
		const known = this.workshops.get(size);
		if (known) return known;
		const made = workshopData(size, Date.now());
		this.workshops.set(size, made);
		return made;
	}

	private async answer<T>(
		options: RequestOptions | undefined,
		work: () => unknown,
	): Promise<ApiResponse<T>> {
		const { delay, isDown } = this.state;
		await new Promise((resolve) => setTimeout(resolve, delay));
		options?.signal?.throwIfAborted();
		if (isDown) throw new TypeError("Failed to fetch");
		return { data: work() as T, meta: {} };
	}
}

interface RepairsQuery {
	dateFrom: string;
	dateTo: string;
	customerId?: string;
	device?: string;
	status?: string[];
	search?: string;
}

/** What the server is asked for: the repairs of a period, narrowed by what else is named. */
function select(repairs: readonly Repair[], query: RepairsQuery): Repair[] {
	const [from, to] = [Date.parse(query.dateFrom), Date.parse(query.dateTo)];
	const { customerId, device, status, search } = query;
	const text = search?.toLowerCase();
	return repairs.filter((repair) => {
		const at = Date.parse(repair.receivedAt);
		return (
			at >= from &&
			at <= to &&
			(!customerId || repair.customerId === customerId) &&
			(!device || repair.device === device) &&
			(!status || status.includes(repair.status)) &&
			(!text || `${repair.number} ${repair.device}`.toLowerCase().includes(text))
		);
	});
}

export const workshopServer = new WorkshopServer();

/** What the server is set to, and how it was read last. */
export const useWorkshop = (): State =>
	useSyncExternalStore(workshopServer.subscribe, workshopServer.getState);

export const workshopPlace: PlaceOf<WorkshopOwner> = {
	useOwner: () => ({ size: useWorkshop().size }),
	base: ({ size }) => `/api/workshops/${size}`,
};
