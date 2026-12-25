import { type PlainDate, todayInZone } from "@verstat/values";
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { makeClients, makeMasters, makeOrders, makeParts, TIME_ZONE } from "./generate";
import type { Client, Master, Order, Part } from "./types";

/** The whole state of the workshop, in the memory of the page: a reload brings back the beginning. */
interface Workshop {
	today: PlainDate;
	orders: readonly Order[];
	clients: readonly Client[];
	masters: readonly Master[];
	parts: readonly Part[];
	client: (id: string) => Client | undefined;
	master: (id: string) => Master | undefined;
	part: (id: string) => Part | undefined;
	addOrder: (order: Omit<Order, "id">) => string;
	changeOrder: (id: string, change: Partial<Order>) => void;
	removeOrder: (id: string) => void;
	/** Gives back an order that was removed, as it was. */
	restoreOrder: (order: Order) => void;
	addClient: (client: Omit<Client, "id" | "index">) => string;
	changeMaster: (id: string, change: Partial<Master>) => void;
	changePart: (id: string, change: Partial<Part>) => void;
}

const WorkshopContext = createContext<Workshop | null>(null);

function patched<T extends { id: string }>(
	list: readonly T[],
	id: string,
	change: Partial<T>,
): T[] {
	return list.map((item) => (item.id === id ? { ...item, ...change } : item));
}

export function WorkshopProvider({ children }: { children: React.ReactNode }): React.ReactElement {
	const [today] = useState(() => todayInZone(TIME_ZONE));
	const [parts, setParts] = useState(makeParts);
	const [orders, setOrders] = useState(() => makeOrders(today, makeParts()));
	const [clients, setClients] = useState(() => makeClients(today));
	const [masters, setMasters] = useState(makeMasters);

	const addOrder = useCallback<Workshop["addOrder"]>(
		(order) => {
			const id = String(Math.max(...orders.map((item) => Number(item.id))) + 1);
			setOrders((list) => [...list, { ...order, id }]);
			return id;
		},
		[orders],
	);
	const addClient = useCallback<Workshop["addClient"]>(
		(client) => {
			const index = clients.length;
			setClients((list) => [...list, { ...client, id: `c${index}`, index }]);
			return `c${index}`;
		},
		[clients],
	);

	const value = useMemo<Workshop>(() => {
		const clientsById = new Map(clients.map((item) => [item.id, item]));
		const mastersById = new Map(masters.map((item) => [item.id, item]));
		const partsById = new Map(parts.map((item) => [item.id, item]));
		return {
			today,
			orders,
			clients,
			masters,
			parts,
			client: (id) => clientsById.get(id),
			master: (id) => mastersById.get(id),
			part: (id) => partsById.get(id),
			addOrder,
			changeOrder: (id, change) => setOrders((list) => patched(list, id, change)),
			removeOrder: (id) => setOrders((list) => list.filter((item) => item.id !== id)),
			restoreOrder: (order) =>
				setOrders((list) => [...list.filter((item) => item.id !== order.id), order]),
			addClient,
			changeMaster: (id, change) => setMasters((list) => patched(list, id, change)),
			changePart: (id, change) => setParts((list) => patched(list, id, change)),
		};
	}, [today, orders, clients, masters, parts, addOrder, addClient]);

	return <WorkshopContext value={value}>{children}</WorkshopContext>;
}

export function useWorkshop(): Workshop {
	const workshop = useContext(WorkshopContext);
	if (!workshop) throw new Error("useWorkshop is called outside of WorkshopProvider");
	return workshop;
}
