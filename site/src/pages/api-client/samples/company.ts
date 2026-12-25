import type { PlaceOf } from "@verstat/api-client";
import { createContext, useContext } from "react";

export interface CompanyOwner {
	companyId: string;
}

/** Which company the screens below work with; `null` while it isn't known. */
export const CompanyContext = createContext<string | null>(null);

export const companyPlace: PlaceOf<CompanyOwner> = {
	useOwner: () => {
		const companyId = useContext(CompanyContext);
		return companyId ? { companyId } : null;
	},
	base: ({ companyId }) => `/api/companies/${companyId}`,
};
