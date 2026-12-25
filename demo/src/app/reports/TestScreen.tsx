import { useTranslation } from "@verstat/i18n";
import {
	Alert,
	AlertDescription,
	AlertTitle,
	Badge,
	Button,
	Card,
	cn,
	Modal,
	SegmentedControl,
	TimeSeriesChart,
	useDateFormatter,
	useOverlayState,
} from "@verstat/ui";
import { CircleCheck, FileCheck, Refrigerator } from "@verstat/ui/icons";
import { startOfDayUtc, toIsoDateTime } from "@verstat/values";
import { useMemo, useState } from "react";
import { alertVariant, badgeTone, LOOK } from "#kit-look";
import { TIME_ZONE } from "../data/generate";
import { useWorkshop } from "../data/store";
import { PageHeader } from "../shell/PageHeader";
import fridge from "./fridge.svg";
import { makeTestRun } from "./test-run";

const PHASES = [
	{ key: "warm", tone: "bg-chart-band-critical" },
	{ key: "cooling", tone: "bg-chart-band-warning" },
	{ key: "work", tone: "bg-chart-band-good" },
	{ key: "lost", tone: "bg-chart-band-muted" },
] as const;

/** A repaired fridge on the bench: is it as cold as it has to be, and what does it take. */
export function TestScreen(): React.ReactElement {
	const { t, i18n } = useTranslation("reports");
	const { today } = useWorkshop();
	const { formatDateTime } = useDateFormatter();
	const [hours, setHours] = useState(12);
	const report = useOverlayState();

	const run = useMemo(() => {
		// Till nine in the morning of today, when the bench is looked at.
		const nine = Date.parse(startOfDayUtc(today, TIME_ZONE)) / 1000 + 9 * 3600;
		return makeTestRun(nine, hours);
	}, [today, hours]);
	const moment = (value: number) =>
		formatDateTime(toIsoDateTime(new Date(value * 1000).toISOString()));
	const digits = new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 1 });

	const facts = [
		[t("model"), "Nord 548-020"],
		[t("order"), "№ 1021"],
		[t("replaced"), t("replacedPart")],
		[t("average"), `${digits.format(4.2)} °C`],
		[t("perDay"), t("kilowatts", { value: digits.format(0.9) })],
	];

	return (
		<div className="flex flex-col gap-4">
			<PageHeader title={t("testTitle")} summary={t("testHint")}>
				<SegmentedControl
					items={[6, 12, 24].map((value) => ({ value, label: t("hours", { count: value }) }))}
					value={hours}
					onChange={setHours}
					size="sm"
				/>
			</PageHeader>
			<div className="flex flex-col items-start gap-4 xl:flex-row">
				<Card variant={LOOK.card} className="w-full overflow-hidden xl:w-80 xl:shrink-0">
					<Card.Media src={fridge} height={176} className="bg-secondary-container" />
					<Card.Header
						title={t("fridge")}
						subtitle={moment(run.time[0] ?? 0)}
						action={<Badge label={t("passed")} icon={CircleCheck} {...badgeTone("success")} />}
					/>
					<Card.Content className="pt-3">
						<dl className={cn("flex flex-col gap-2", LOOK.body)}>
							{facts.map(([name, value]) => (
								<div key={name} className="flex justify-between gap-4">
									<dt className="text-on-surface-variant">{name}</dt>
									<dd className="text-right">{value}</dd>
								</div>
							))}
						</dl>
					</Card.Content>
					<Card.Footer className="pt-4">
						<Button
							variant="tonal"
							fullWidth
							icon={<FileCheck className="size-4" />}
							onClick={report.open}
						>
							{t("openAct")}
						</Button>
					</Card.Footer>
				</Card>
				<div className="flex w-full min-w-0 flex-1 flex-col gap-4">
					<Card variant={LOOK.card}>
						<Card.Header title={t("temperature")} subtitle={t("temperatureHint")} />
						<Card.Content className="pt-3">
							<TimeSeriesChart
								ariaLabel={t("temperature")}
								height={240}
								syncKey="bench"
								timeZone={TIME_ZONE}
								time={run.time}
								bands={run.bands}
								lines={[
									{
										label: t("temperature"),
										color: 1,
										values: run.temperature,
										min: run.min,
										max: run.max,
									},
								]}
								formatTime={moment}
								formatValue={(value) => `${digits.format(value)} °C`}
							/>
							<ul className={cn("mt-3 flex flex-wrap gap-x-4 gap-y-1", LOOK.caption)}>
								{PHASES.map(({ key, tone }) => (
									<li key={key} className="flex items-center gap-1.5">
										<span aria-hidden="true" className={cn("size-2.5 rounded-pill", tone)} />
										{t(`phase.${key}`)}
									</li>
								))}
							</ul>
						</Card.Content>
					</Card>
					<Card variant={LOOK.card}>
						<Card.Header title={t("power")} />
						<Card.Content className="pt-3">
							<TimeSeriesChart
								ariaLabel={t("power")}
								height={150}
								syncKey="bench"
								timeZone={TIME_ZONE}
								time={run.time}
								scales={[{ key: "power", unit: t("watt"), includeZero: true }]}
								lines={[{ label: t("power"), color: 3, values: run.power, scale: "power" }]}
								formatTime={moment}
								formatValue={(value) => String(Math.round(value))}
							/>
						</Card.Content>
					</Card>
				</div>
			</div>
			{report.canRender && (
				<Modal
					open={report.isActive}
					onClose={report.close}
					onExited={report.onExited}
					title={t("act")}
					size="sm"
					primaryAction={{ label: t("print"), onClick: () => window.print() }}
					secondaryAction={{ label: t("close"), onClick: report.close }}
				>
					<div className="flex flex-col gap-4">
						<Alert variant={alertVariant("success")} icon={<Refrigerator className="size-4" />}>
							<AlertTitle>{t("passed")}</AlertTitle>
							<AlertDescription>{t("actText")}</AlertDescription>
						</Alert>
						<p className={LOOK.body}>{t("actGuarantee")}</p>
					</div>
				</Modal>
			)}
		</div>
	);
}
