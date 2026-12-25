import { createContext, type ReactNode, useContext } from "react";
import type { PlaceOf } from "../api/index.js";

/** The owner of the data in the tests of the package: a company. The package knows no real owner. */
export interface CompanyOwner {
	companyId: string;
}

const CompanyContext = createContext<string | null>(null);

export const companyPlace: PlaceOf<CompanyOwner> = {
	useOwner: () => {
		const companyId = useContext(CompanyContext);
		return companyId ? { companyId } : null;
	},
	base: ({ companyId }) => `/api/companies/${companyId}`,
};

/** A wrapper for `renderHook`: all that is inside belongs to this company. */
export function withCompany(companyId: string) {
	return ({ children }: { children: ReactNode }) => (
		<CompanyContext.Provider value={companyId}>{children}</CompanyContext.Provider>
	);
}
