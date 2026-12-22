import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription, AlertTitle } from "@verstat/ui";
import { Info, TriangleAlert } from "@verstat/ui/icons";
import { ComponentShowcase } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

export default function AlertStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	return (
		<div className="space-y-8">
			<StandHeader title="Alert" lead={t("alert.lead")} component="alert" />

			<ComponentShowcase
				title="Alert"
				description={t("alert.description")}
				controls={[]}
				renderPreview={() => (
					<div className="flex flex-col gap-4 w-full max-w-2xl">
						<Alert>
							<AlertTitle>{t("alert.default.title")}</AlertTitle>
							<AlertDescription>{t("alert.default.text")}</AlertDescription>
						</Alert>

						<Alert variant="primary" icon={<Info className="w-5 h-5" aria-hidden="true" />}>
							<AlertTitle>{t("alert.primary.title")}</AlertTitle>
							<AlertDescription>{t("alert.primary.text")}</AlertDescription>
						</Alert>

						<Alert variant="error" icon={<TriangleAlert className="w-5 h-5" aria-hidden="true" />}>
							<AlertTitle>{t("alert.error.title")}</AlertTitle>
							<AlertDescription>{t("alert.error.text")}</AlertDescription>
						</Alert>
					</div>
				)}
			/>
		</div>
	);
}
