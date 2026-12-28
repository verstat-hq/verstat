import { type EntitySelectRegistry, FormsProvider } from "@verstat/forms";
import { CustomerSelect } from "./CustomerSelect";

/** The select of every collection that a field links to, by the name of the collection. */
const selects: EntitySelectRegistry = { customers: CustomerSelect };

/** At the root of the application, inside the providers of the kit. */
export function Root({ children }: { children: React.ReactNode }) {
	return <FormsProvider selects={selects}>{children}</FormsProvider>;
}
