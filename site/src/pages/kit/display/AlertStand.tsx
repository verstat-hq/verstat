import { useTranslation } from "@verstat/i18n";
import { Alert, AlertDescription, AlertTitle } from "@verstat/ui";
import { CircleAlert, CircleCheck, Info, Megaphone, TriangleAlert } from "@verstat/ui/icons";
import { ComponentShowcase } from "../../../showcase/ComponentShowcase";
import { StandHeader } from "../../../showcase/StandHeader";

/** The four tones of a status, and the color of the product. */
const TONES = [
	{ tone: "info", icon: Info },
	{ tone: "success", icon: CircleCheck },
	{ tone: "warning", icon: TriangleAlert },
	{ tone: "error", icon: CircleAlert },
	{ tone: "primary", icon: Megaphone },
] as const;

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

						{TONES.map(({ tone, icon: Icon }) => (
							<Alert key={tone} variant={tone} icon={<Icon aria-hidden="true" />}>
								<AlertTitle>{t(`alert.${tone}.title`)}</AlertTitle>
								<AlertDescription>{t(`alert.${tone}.text`)}</AlertDescription>
							</Alert>
						))}
					</div>
				)}
			/>
		</div>
	);
}
