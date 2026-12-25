import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	AlertTitle,
	Button,
	Card,
	cn,
	DefaultErrorFallback,
	ErrorBoundary,
	Logo,
	UpdatePromptModal,
	useEnvironment,
	useLayoutMode,
} from "@verstat/ui";
import { Bomb, Download, RotateCcw } from "@verstat/ui/icons";
import { useState } from "react";
import { alertVariant, KIT, LOOK } from "#kit-look";
import { patchParams, useRoute } from "../route";
import { PageHeader } from "../shell/PageHeader";

/** What a person rarely needs: the version, the device, and how the application takes an error. */
export function ServiceScreen(): React.ReactElement {
	const { t } = useTranslation("settings");
	const environment = useEnvironment();
	const layout = useLayoutMode();
	const isUpdating = useRoute().params.get("update") === "1";
	const [isWhole, setIsWhole] = useState(false);

	const facts = [
		[t("kit"), t(`kitName.${KIT}`)],
		[t("window"), `${environment.viewport.width} × ${environment.viewport.height}`],
		[t("deviceName"), t(`deviceType.${environment.device.type}`)],
		[t("layout"), t(`layoutMode.${layout}`)],
		[t("touch"), environment.capabilities.hasTouch ? t("yes") : t("no")],
	];

	return (
		<div className="flex max-w-3xl flex-col gap-4">
			<PageHeader title={t("serviceTitle")} summary={t("serviceHint")}>
				<Logo collapsed size="sm" />
			</PageHeader>
			<Card variant={LOOK.card} padding="lg">
				<Card.Header
					title={t("version")}
					action={
						<Button
							variant="tonal"
							icon={<Download className="size-4" />}
							onClick={() => patchParams({ update: "1" })}
						>
							{t("checkUpdate")}
						</Button>
					}
				/>
				<Card.Content className="pt-4">
					<dl className={cn("flex flex-col gap-2", LOOK.body)}>
						{facts.map(([name, value]) => (
							<div key={name} className="flex justify-between gap-4">
								<dt className="text-on-surface-variant">{name}</dt>
								<dd>{value}</dd>
							</div>
						))}
					</dl>
				</Card.Content>
			</Card>
			<ErrorBoundary
				fallback={(error, reset) => (
					<Alert variant={alertVariant("error")} icon={<Bomb className="size-4" />}>
						<AlertTitle>{t("blockBroken")}</AlertTitle>
						<AlertDescription>
							<p>{error.message}</p>
							<Button
								size="sm"
								variant="outlined"
								className="mt-3"
								icon={<RotateCcw className="size-4" />}
								onClick={reset}
							>
								{t("restore")}
							</Button>
						</AlertDescription>
					</Alert>
				)}
			>
				<Fragile onShowWhole={() => setIsWhole(true)} />
			</ErrorBoundary>
			{isWhole && (
				<div className="fixed inset-0 z-50 overflow-y-auto">
					<DefaultErrorFallback
						error={new Error(t("sampleError"))}
						reloadLabel={t("backToWork")}
						onReload={() => setIsWhole(false)}
					/>
				</div>
			)}
			<UpdatePromptModal
				open={isUpdating}
				onReload={() => patchParams({ update: null })}
				onLater={() => patchParams({ update: null })}
			/>
		</div>
	);
}

/** A block that breaks at a press: the screen around it stays, and the block can be brought back. */
function Fragile({ onShowWhole }: { onShowWhole: () => void }): React.ReactElement {
	const { t } = useTranslation("settings");
	const [isBroken, setIsBroken] = useState(false);
	if (isBroken) throw new Error(t("sampleError"));

	return (
		<Card variant={LOOK.card} padding="lg">
			<Card.Header title={t("errors")} subtitle={t("errorsHint")} />
			<Card.Footer align="start" className="flex-wrap pt-4">
				<Button
					variant="outlined"
					icon={<Bomb className="size-4" />}
					onClick={() => setIsBroken(true)}
				>
					{t("breakBlock")}
				</Button>
				<Button variant="text" onClick={onShowWhole}>
					{t("showWhole")}
				</Button>
			</Card.Footer>
		</Card>
	);
}
