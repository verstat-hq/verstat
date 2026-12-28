import { useTranslation } from "@verstat/i18n";
import { Button, useOverlayState } from "@verstat/ui";
import { useEffect } from "react";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { useRepairsState } from "../demo/repairs-api";
import { useCustomers } from "../samples/customers";
import { RepairForm } from "../samples/RepairForm";
import { RepairValues } from "../samples/RepairValues";
import { Root } from "../samples/Root";

/** The fields of the first repair, and the form that changes it beside them. */
export function ValuesDemo(): React.ReactElement {
	const { t } = useTranslation("formsValues");
	const form = useOverlayState();
	const { repairs } = useRepairsState();
	const { itemsById: customers, getList: getCustomers } = useCustomers();
	const [repair] = repairs;

	useEffect(() => {
		void getCustomers();
	}, [getCustomers]);

	/** A customer may have been created inside the form, and even if the form was given up. */
	function finish(): void {
		form.close();
		void getCustomers();
	}

	return (
		<ShowcasePanel
			title={t("values.live.title")}
			lead={t("values.live.lead")}
			className="space-y-6"
		>
			{repair && (
				<div className="max-w-md">
					<RepairValues
						repair={repair}
						customerName={customers.get(repair.customerId ?? "")?.name}
					/>
				</div>
			)}
			<Button variant="outlined" onClick={() => form.open()}>
				{t("values.live.edit")}
			</Button>
			{form.canRender && (
				<Root>
					<RepairForm
						repairId={repair?.id}
						open={form.isActive}
						onExited={form.onExited}
						onSaved={finish}
						onClose={finish}
					/>
				</Root>
			)}
		</ShowcasePanel>
	);
}
