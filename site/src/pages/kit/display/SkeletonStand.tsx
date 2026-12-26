import { useTranslation } from "@verstat/i18n";
import {
	Button,
	Card,
	EmptyState,
	LoadingBar,
	SegmentedControl,
	Skeleton,
	SkeletonGroup,
	type SkeletonMotion,
	Table,
	type TableColumn,
} from "@verstat/ui";
import { SearchX } from "@verstat/ui/icons";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

const WIDTHS = ["w-4/5", "w-3/5", "w-2/3", "w-1/2"] as const;

/** A person of a list, whose name and address haven't come yet. */
function PersonSkeleton({ width }: { width: string }): React.ReactElement {
	return (
		<div className="flex items-center gap-3 py-2">
			<Skeleton shape="circle" />
			<div className="min-w-0 flex-1">
				<div className="text-card-title">
					<Skeleton className={width} />
				</div>
				<div className="text-body">
					<Skeleton className="w-2/5" />
				</div>
			</div>
		</div>
	);
}

/** What a table has to show: the records, or one of the states without them. */
const STATES = ["ready", "first", "again", "empty", "failed"] as const;
type State = (typeof STATES)[number];

const PARTS = ["pump", "seal", "heater", "thermostat", "bearing", "valve"] as const;

interface Part {
	id: string;
	name: string;
	shelf: string;
	count: number;
	price: string;
}

function TableExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [state, setState] = useState<State>("first");
	const parts = PARTS.map<Part>((part, index) => ({
		id: part,
		name: t(`skeleton.table.part.${part}`),
		shelf: `A-${index + 1}`,
		count: (index * 7) % 12,
		price: `${120 + index * 85} ₴`,
	}));
	const columns = useMemo<TableColumn<Part>[]>(
		() => [
			{ key: "name", header: t("skeleton.table.name"), width: 200, pinned: "start" },
			{ key: "shelf", header: t("skeleton.table.shelf"), width: 160 },
			{ key: "count", header: t("skeleton.table.count"), width: 160, align: "end" },
			{ key: "price", header: t("skeleton.table.price"), width: 180, align: "end" },
		],
		[t],
	);
	const hasRows = state === "ready" || state === "again";

	return (
		<div className="flex flex-col gap-3">
			<SegmentedControl
				aria-label={t("skeleton.table.title")}
				items={STATES.map((value) => ({ value, label: t(`skeleton.table.state.${value}`) }))}
				value={state}
				onChange={setState}
			/>
			{/* Narrower than its columns on purpose: the edge of the pinned one is seen. */}
			<div className="h-80 max-w-xl overflow-hidden rounded-container border border-outline-variant">
				<Table
					aria-label={t("skeleton.table.title")}
					rows={hasRows ? parts : []}
					rowKey="id"
					columns={columns}
					loading={state === "first" || state === "again"}
					empty={
						state === "failed" ? (
							<EmptyState
								tone="error"
								title={t("emptyState.failed.title")}
								description={t("emptyState.failed.text")}
								action={{ label: t("emptyState.failed.action"), onClick: () => setState("first") }}
							/>
						) : (
							<EmptyState
								icon={SearchX}
								title={t("emptyState.notFound.title")}
								description={t("emptyState.notFound.text")}
								action={{
									label: t("emptyState.notFound.action"),
									onClick: () => setState("ready"),
								}}
							/>
						)
					}
				/>
			</div>
		</div>
	);
}

/** Records in a layout of the product's own, which are read again for three seconds. */
function LoadingBarExample(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");
	const [isAgain, setIsAgain] = useState(false);
	const reload = (): void => {
		setIsAgain(true);
		setTimeout(() => setIsAgain(false), 3_000);
	};

	return (
		<div className="flex flex-col items-start gap-3">
			<Button size="sm" variant="outlined" disabled={isAgain} onClick={reload}>
				{t("skeleton.bar.reload")}
			</Button>
			<Card
				variant="outlined"
				className="relative w-full max-w-sm overflow-hidden"
				aria-busy={isAgain || undefined}
			>
				{isAgain && <LoadingBar className="absolute inset-x-0 top-0" />}
				<Card.Header title={t("skeleton.bar.card")} subtitle={t("skeleton.bar.cardText")} />
			</Card>
		</div>
	);
}

export default function SkeletonStand(): React.ReactElement {
	const { t } = useTranslation("kitDisplay");

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "motion",
				type: "select",
				label: "motion",
				options: ["breathe", "gleam", "still"],
				defaultValue: "breathe",
			},
			{ name: "fade", type: "switch", label: "fade", defaultValue: true },
		],
		[],
	);

	return (
		<div className="space-y-8">
			<StandHeader title="Skeleton" lead={t("skeleton.lead")} component="skeleton" />

			<ComponentShowcase
				title="SkeletonGroup"
				description={t("skeleton.description")}
				controls={controls}
				renderPreview={(props) => (
					// Another way begins anew, as a skeleton that has just come.
					<SkeletonGroup
						key={String(props.motion)}
						motion={props.motion as SkeletonMotion}
						fade={Boolean(props.fade)}
						className="w-full max-w-sm"
					>
						{WIDTHS.map((width) => (
							<PersonSkeleton key={width} width={width} />
						))}
					</SkeletonGroup>
				)}
			/>

			<ShowcasePanel title={t("skeleton.table.title")} lead={t("skeleton.table.lead")}>
				<TableExample />
			</ShowcasePanel>

			<ShowcasePanel
				title={t("skeleton.shapes.title")}
				lead={t("skeleton.shapes.lead")}
				className="grid gap-6 md:grid-cols-2"
			>
				<div>
					<p className="text-page-title">{t("skeleton.shapes.heading")}</p>
					<p className="text-body">{t("skeleton.shapes.text")}</p>
					<div className="mt-3 h-24 rounded-control bg-primary-container" />
				</div>
				<SkeletonGroup>
					<div className="text-page-title">
						<Skeleton className="w-2/3" />
					</div>
					<div className="text-body">
						<Skeleton className="w-4/5" />
					</div>
					<Skeleton shape="block" className="mt-3 h-24" />
				</SkeletonGroup>
			</ShowcasePanel>

			<ShowcasePanel title="LoadingBar" lead={t("skeleton.bar.lead")}>
				<LoadingBarExample />
			</ShowcasePanel>
		</div>
	);
}
