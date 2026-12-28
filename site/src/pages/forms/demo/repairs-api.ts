import { ApiError } from "@verstat/api-client";
import { ErrorCode, ValidationErrorCode } from "@verstat/contract";
import type { FormValues } from "@verstat/forms";
import { toIsoDateTime, toPlainDate } from "@verstat/values";
import { useSyncExternalStore } from "react";
import { type Repair, RepairStatus } from "../samples/repair-model";
import { FIRST_CUSTOMER_ID } from "./customers-server";

/** What came to the server: a creation, or a change of a record, with its body. */
export interface SentRequest {
	method: "POST" | "PATCH";
	id: string | null;
	body: FormValues;
}

interface State {
	repairs: readonly Repair[];
	sent: SentRequest | null;
	saved: Repair | null;
}

const now = () => toIsoDateTime(new Date().toISOString());

function seed(): State {
	const stamps = { createdAt: now(), updatedAt: now() };

	return {
		sent: null,
		saved: null,
		repairs: [
			{
				id: "6c1f2f0a-3b7e-4f52-9a61-0f3f5a9c1e01",
				number: "R-1042",
				device: "Espresso machine",
				customerId: FIRST_CUSTOMER_ID,
				problem: "Leaks from the group head",
				status: RepairStatus.InProgress,
				dueDate: toPlainDate("2026-12-11"),
				hours: 3,
				warranty: false,
				...stamps,
			},
			{
				id: "6c1f2f0a-3b7e-4f52-9a61-0f3f5a9c1e02",
				number: "R-1043",
				device: "Cordless drill",
				customerId: null,
				problem: null,
				status: RepairStatus.New,
				dueDate: null,
				hours: null,
				warranty: true,
				...stamps,
			},
		],
	};
}

/**
 * The server of repairs, in the memory of the page: the site has no backend. The names of its data
 * are made up, and aren't translated.
 */
class RepairsApi {
	/** How long it thinks: without it nobody sees the waiting. */
	delay = 300;
	/** Every saving is refused, as when the connection is lost. */
	isRefusing = false;
	private state = seed();
	private readonly listeners = new Set<() => void>();

	async read(id: string): Promise<Repair | null> {
		await this.answer();
		return this.state.repairs.find((repair) => repair.id === id) ?? null;
	}

	async create(body: FormValues): Promise<Repair> {
		await this.receive({ method: "POST", id: null, body });
		const id = crypto.randomUUID();
		// the form sends a whole body, checked by the model
		const repair = { ...body, id, createdAt: now(), updatedAt: now() } as Repair;
		return this.save(repair, [...this.state.repairs, repair]);
	}

	async change(id: string, body: FormValues): Promise<Repair> {
		await this.receive({ method: "PATCH", id, body });
		const current = this.state.repairs.find((repair) => repair.id === id);
		if (!current) throw new ApiError(ErrorCode.EntityNotFound, "no such repair", 404);
		const repair = { ...current, ...body, updatedAt: now() } as Repair;
		return this.save(
			repair,
			this.state.repairs.map((it) => (it.id === id ? repair : it)),
		);
	}

	/** The first records again. */
	reset(): void {
		this.isRefusing = false;
		this.set(seed());
	}

	readonly subscribe = (listener: () => void): (() => void) => {
		this.listeners.add(listener);
		return () => this.listeners.delete(listener);
	};

	readonly getState = (): State => this.state;

	private async receive(sent: SentRequest): Promise<void> {
		this.set({ ...this.state, sent, saved: null });
		await this.answer();
		if (this.isRefusing) throw new ApiError(ErrorCode.Internal, "the server is down", 500);

		const { number } = sent.body;
		if (this.state.repairs.some((repair) => repair.number === number && repair.id !== sent.id)) {
			// a refusal of a field: the server names the field and the code, and the form finds the words
			throw new ApiError(ErrorCode.ValidationError, "the number is taken", 409, [
				{ field: "number", code: ValidationErrorCode.InUse },
			]);
		}
	}

	private save(saved: Repair, repairs: readonly Repair[]): Repair {
		this.set({ ...this.state, repairs, saved });
		return saved;
	}

	private async answer(): Promise<void> {
		if (this.delay > 0) await new Promise((resolve) => setTimeout(resolve, this.delay));
	}

	private set(state: State): void {
		this.state = state;
		for (const listener of this.listeners) listener();
	}
}

export const repairsApi = new RepairsApi();

/** What the server holds now, and the last request to it. */
export const useRepairsState = (): State =>
	useSyncExternalStore(repairsApi.subscribe, repairsApi.getState);
