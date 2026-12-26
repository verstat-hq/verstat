import { useTranslation } from "@verstat/i18n";
import { Card, Skeleton, SkeletonGroup } from "@verstat/ui";
import { LOOK } from "../look";

/** A line for each of the seven masters. */
const MASTERS = ["w-4/5", "w-3/5", "w-2/3", "w-1/2", "w-11/12", "w-7/12", "w-5/12"] as const;

/**
 * The report that isn't counted yet. A page of its own layout makes its skeleton of the same cards: the
 * names are known already, the figures wait.
 */
export function MoneySkeleton(): React.ReactElement {
	const { t } = useTranslation("reports");
	return (
		<SkeletonGroup className="flex flex-col gap-4">
			<div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
				{(["earned", "count", "average", "unpaid"] as const).map((key) => (
					<Card key={key} className="h-full gap-1">
						<p className={LOOK.caption}>{t(`total.${key}`)}</p>
						<p className={LOOK.figure}>
							<Skeleton className="w-3/5" />
						</p>
						<div className="mt-1 flex h-[22px] items-center text-caption">
							<Skeleton className="w-14" />
						</div>
					</Card>
				))}
			</div>
			<div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
				<Card className="min-w-0">
					<Card.Header title={t("byDay")} />
					<Card.Content className="pt-3">
						<div className="flex h-[260px] flex-col justify-between pb-5 text-caption">
							{[0, 1, 2, 3, 4].map((line) => (
								<div key={line} className="flex items-center gap-3">
									<Skeleton className="w-10" />
									<span className="h-px flex-1 bg-outline-variant" />
								</div>
							))}
						</div>
					</Card.Content>
				</Card>
				<Card>
					<Card.Header title={t("byMaster")} />
					<Card.Content className="flex flex-col gap-3 pt-3 text-body">
						{MASTERS.map((width) => (
							<div key={width}>
								<Skeleton className={width} />
								<Skeleton shape="block" className="mt-1.5 h-1.5 rounded-pill" />
							</div>
						))}
					</Card.Content>
				</Card>
			</div>
		</SkeletonGroup>
	);
}
