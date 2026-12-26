import { useTranslation } from "@verstat/i18n";
import {
	Badge,
	Card,
	cn,
	DateTimeRangePicker,
	type DateTimeRangeValue,
	EmptyState,
	LoadingBar,
	TimeSeriesChart,
	useDateFormatter,
	useDateTimeRangeParts,
} from "@verstat/ui";
import { ChartColumn, TrendingDown, TrendingUp } from "@verstat/ui/icons";
import { addDaysToPlainDate, SemanticPeriod, startOfDayUtc, toIsoDateTime } from "@verstat/values";
import { useMemo, useState } from "react";
import { TIME_ZONE } from "../data/generate";
import { useRecords } from "../data/records";
import { useWorkshop } from "../data/store";
import { useTexts } from "../data/texts";
import type { Order } from "../data/types";
import { LOOK } from "../look";
import { daysOf } from "../orders/filters";
import { ColorDot } from "../shell/ColorDot";
import { PageHeader } from "../shell/PageHeader";
import { MoneySkeleton } from "./MoneySkeleton";

const PERIODS = [
	SemanticPeriod.Today,
	SemanticPeriod.ThisWeek,
	SemanticPeriod.PreviousWeek,
	SemanticPeriod.Last7Days,
	SemanticPeriod.Last30Days,
	SemanticPeriod.ThisMonth,
] as const;

const seconds = (moment: string) => Date.parse(moment) / 1000;
const sumOf = (orders: readonly Order[]) => orders.reduce((sum, order) => sum + order.sum, 0);

/** What the workshop has earned over a period, day by day and by master. */
export function MoneyScreen(): React.ReactElement {
	const { t } = useTranslation(["reports", "common"]);
	const { orders, masters, today } = useWorkshop();
	const texts = useTexts();
	const { formatDate } = useDateFormatter();
	const partsOf = useDateTimeRangeParts();
	const [period, setPeriod] = useState<DateTimeRangeValue | null>(SemanticPeriod.Last30Days);
	const { name, dates } = partsOf(period);
	const records = useRecords("money");

	const report = useMemo(() => {
		const [from, to] = period ? daysOf(period, today) : [addDaysToPlainDate(today, -29), today];
		const mine = orders.filter(
			(order) => order.date >= from && order.date <= to && order.status !== "off",
		);
		const done = mine.filter((order) => order.status === "done");
		const days: { time: number; done: number; planned: number }[] = [];
		for (let day = from; day <= to && days.length < 400; day = addDaysToPlainDate(day, 1)) {
			const ofDay = mine.filter((order) => order.date === day);
			days.push({
				time: seconds(startOfDayUtc(day, TIME_ZONE)),
				done: sumOf(ofDay.filter((order) => order.status === "done")),
				planned: sumOf(ofDay),
			});
		}
		return {
			earned: sumOf(done),
			unpaid: sumOf(done.filter((order) => !order.paid)),
			average: done.length ? Math.round(sumOf(done) / done.length / 10) * 10 : 0,
			count: done.length,
			days,
			byMaster: masters
				.map((master) => ({
					master,
					sum: sumOf(done.filter((order) => order.masterId === master.id)),
				}))
				.sort((a, b) => b.sum - a.sum),
		};
	}, [orders, masters, period, today]);

	const totals = [
		{ key: "earned", value: texts.sum(report.earned), change: 12 },
		{ key: "count", value: String(report.count), change: 4 },
		{ key: "average", value: texts.sum(report.average), change: 7 },
		{ key: "unpaid", value: texts.sum(report.unpaid), change: -18 },
	] as const;
	const most = Math.max(1, ...report.byMaster.map((item) => item.sum));

	return (
		<div className="flex flex-col gap-4">
			<PageHeader title={t("moneyTitle")} summary={name ? `${name} · ${dates}` : dates}>
				<div className="w-full sm:w-80">
					<DateTimeRangePicker
						periods={PERIODS}
						value={period}
						onChange={setPeriod}
						placeholder={t("period")}
					/>
				</div>
			</PageHeader>
			{records.isFirst ? (
				<MoneySkeleton />
			) : records.hasRows ? (
				<div className="relative flex flex-col gap-4" aria-busy={records.isAgain || undefined}>
					{records.isAgain && <LoadingBar className="absolute inset-x-0 -top-2.5 rounded-pill" />}
					<ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
						{totals.map(({ key, value, change }) => {
							const isGood = key === "unpaid" ? change < 0 : change > 0;
							return (
								<li key={key}>
									<Card className="h-full gap-1">
										<p className={LOOK.caption}>{t(`total.${key}`)}</p>
										<p className={LOOK.figure}>{value}</p>
										<div className="mt-1 flex">
											<Badge
												label={t("percent", {
													value: `${change > 0 ? "+" : "−"}${Math.abs(change)}`,
												})}
												icon={change > 0 ? TrendingUp : TrendingDown}
												tone={isGood ? "success" : "warning"}
											/>
										</div>
									</Card>
								</li>
							);
						})}
					</ul>
					<div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
						<Card className="min-w-0">
							<Card.Header title={t("byDay")} action={<Legend />} />
							<Card.Content className="pt-3">
								<TimeSeriesChart
									ariaLabel={t("byDay")}
									height={260}
									includeZero
									timeZone={TIME_ZONE}
									time={report.days.map((day) => day.time)}
									lines={[
										{
											label: t("planned"),
											color: 2,
											values: report.days.map((day) => day.planned),
										},
										{ label: t("done"), color: 1, values: report.days.map((day) => day.done) },
									]}
									formatTime={(moment) =>
										formatDate(toIsoDateTime(new Date(moment * 1000).toISOString()), "mediumDate")
									}
									formatValue={(value) => texts.sum(Math.round(value))}
								/>
							</Card.Content>
						</Card>
						<Card>
							<Card.Header title={t("byMaster")} />
							<Card.Content className="pt-3">
								<ul className="flex flex-col gap-3">
									{report.byMaster.map(({ master, sum }) => (
										<li key={master.id} className={LOOK.body}>
											<span className="flex items-center gap-2">
												<ColorDot color={master.color} />
												<span className="min-w-0 flex-1 truncate">{texts.master(master)}</span>
												<span className="shrink-0 tabular-nums">{texts.sum(sum)}</span>
											</span>
											<span className="mt-1.5 block h-1.5 overflow-hidden rounded-pill bg-surface-container">
												<span
													className="block h-full rounded-pill bg-primary"
													style={{ width: `${(sum / most) * 100}%` }}
												/>
											</span>
										</li>
									))}
								</ul>
							</Card.Content>
						</Card>
					</div>
				</div>
			) : (
				<div className={cn(LOOK.panel, "py-6")}>
					{records.isFailed ? (
						<EmptyState
							tone="error"
							title={t("failedTitle")}
							action={{ label: t("common:retry"), onClick: records.retry }}
						/>
					) : (
						<EmptyState icon={ChartColumn} title={t("noneTitle")} description={t("noneText")} />
					)}
				</div>
			)}
		</div>
	);
}

function Legend(): React.ReactElement {
	const { t } = useTranslation("reports");
	return (
		<span className={cn("flex gap-4", LOOK.caption)}>
			<span className="flex items-center gap-1.5">
				<span aria-hidden="true" className="size-2.5 rounded-pill bg-chart-1" />
				{t("done")}
			</span>
			<span className="flex items-center gap-1.5">
				<span aria-hidden="true" className="size-2.5 rounded-pill bg-chart-2" />
				{t("planned")}
			</span>
		</span>
	);
}
