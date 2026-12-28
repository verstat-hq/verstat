import {
	DatasetProvider,
	type EntityFilterSelectRegistry,
	type EntityPreviewRegistry,
} from "@verstat/dataset";
import { useReactRouterAddress } from "@verstat/dataset/react-router";
import { lazy } from "react";
import { CustomerSelect } from "./CustomerSelect";

/** What a record is opened with, by the name of its collection. Its code comes when it is opened. */
const previews: EntityPreviewRegistry = { repairs: lazy(() => import("./RepairPreview")) };

/** What a record is chosen with in a global filter. */
const selects: EntityFilterSelectRegistry = { customers: CustomerSelect };

/** At the root of the application, inside the providers of the kit. */
export function Root({ children }: { children: React.ReactNode }) {
	return (
		<DatasetProvider previews={previews} selects={selects} useAddress={useReactRouterAddress}>
			{children}
		</DatasetProvider>
	);
}
