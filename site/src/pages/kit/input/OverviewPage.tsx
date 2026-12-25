import { useTranslation } from "@verstat/i18n";
import { Card } from "@verstat/ui";
import {
	ArrowRight,
	CircleDot,
	Ellipsis,
	FormInput,
	Hash,
	LayoutGrid,
	ListFilter,
	type LucideIcon,
	MousePointerClick,
	Palette,
	PanelBottom,
	Phone,
	Sliders,
	SlidersHorizontal,
	Square,
	SquareCheck,
	TextQuote,
	ToggleLeft,
} from "@verstat/ui/icons";
import { useMemo } from "react";
import { navKeys } from "../../../app/nav";
import { InlineText } from "../../../article/InlineText";
import { PageLink } from "../../../article/PageLink";
import { DemoNote } from "../../../showcase/DemoNote";

interface ControlItem {
	/** The tab of the stand in this group; the name of the component is the label of the tab. */
	tabId: string;
	/** One line of what it is for; names from code in backticks. */
	description: string;
	icon: LucideIcon;
}

interface ControlGroup {
	id: string;
	title: string;
	description: string;
	icon: LucideIcon;
	items: ControlItem[];
}

/**
 * The overview of the group of input: its components, grouped by what a control is for, each with
 * the line of what it is for and a link to its tab.
 */
export default function OverviewPage(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const { t: tNav } = useTranslation("nav");

	const groups = useMemo<ControlGroup[]>(
		() => [
			{
				id: "actions",
				title: t("overview.groups.actions.title"),
				description: t("overview.groups.actions.description"),
				icon: MousePointerClick,
				items: [
					{
						tabId: "button",
						description: t("overview.button"),
						icon: MousePointerClick,
					},
					{
						tabId: "icon-button",
						description: t("overview.iconButton"),
						icon: Ellipsis,
					},
					{
						tabId: "floating-toolbar",
						description: t("overview.floatingToolbar"),
						icon: PanelBottom,
					},
				],
			},
			{
				id: "controls",
				title: t("overview.groups.controls.title"),
				description: t("overview.groups.controls.description"),
				icon: FormInput,
				items: [
					{ tabId: "input", description: t("overview.input"), icon: FormInput },
					{ tabId: "number-input", description: t("overview.numberInput"), icon: Hash },
					{ tabId: "phone-input", description: t("overview.phoneInput"), icon: Phone },
					{ tabId: "textarea", description: t("overview.textarea"), icon: TextQuote },
					{ tabId: "slider", description: t("overview.slider"), icon: Sliders },
					{
						tabId: "range-slider",
						description: t("overview.rangeSlider"),
						icon: SlidersHorizontal,
					},
					{ tabId: "switch", description: t("overview.switch"), icon: ToggleLeft },
				],
			},
			{
				id: "form",
				title: t("overview.groups.form.title"),
				description: t("overview.groups.form.description"),
				icon: Square,
				items: [
					{
						tabId: "form-section",
						description: t("overview.formSection"),
						icon: LayoutGrid,
					},
					{ tabId: "form-field", description: t("overview.formField"), icon: Square },
				],
			},
			{
				id: "selectors",
				title: t("overview.groups.selectors.title"),
				description: t("overview.groups.selectors.description"),
				icon: SlidersHorizontal,
				items: [
					{ tabId: "select", description: t("overview.select"), icon: ListFilter },
					{
						tabId: "segmented-control",
						description: t("overview.segmentedControl"),
						icon: Sliders,
					},
					{ tabId: "radio", description: t("overview.radio"), icon: CircleDot },
					{ tabId: "checkbox", description: t("overview.checkbox"), icon: SquareCheck },
					{
						tabId: "color-picker",
						description: t("overview.colorPicker"),
						icon: Palette,
					},
				],
			},
		],
		[t],
	);

	const totalControls = groups.reduce((sum, group) => sum + group.items.length, 0);

	return (
		<div className="space-y-10">
			<div className="border-b border-outline-variant/40 pb-6">
				<div className="flex flex-wrap items-center gap-2 mb-1">
					<h2 className="text-2xl font-bold text-on-surface">{t("overview.title")}</h2>
					<span className="inline-flex items-center rounded-compact bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
						{t("overview.count", { count: totalControls })}
					</span>
				</div>
				<p className="text-sm text-on-surface-variant max-w-2xl">
					<InlineText text={t("overview.lead")} />
				</p>
				<DemoNote />
			</div>

			<div className="space-y-8">
				{groups.map((group) => {
					const GroupIcon = group.icon;

					return (
						<section key={group.id} className="space-y-4">
							<div className="flex items-center gap-2.5 bg-surface-container-low/60 px-4 py-2.5 rounded-container border border-outline-variant/40">
								<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-control bg-primary/10 text-primary">
									<GroupIcon className="h-4.5 w-4.5" aria-hidden="true" />
								</div>
								<div>
									<h3 className="text-base font-semibold text-on-surface">{group.title}</h3>
									<p className="text-xs text-on-surface-variant">{group.description}</p>
								</div>
							</div>

							{/* Two columns on a phone too. */}
							<ul className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
								{group.items.map((item) => {
									const ItemIcon = item.icon;

									return (
										<li key={item.tabId}>
											<Card
												variant="outlined"
												className="flex h-full flex-col justify-between p-3 sm:p-4"
											>
												<div className="space-y-2 sm:space-y-3">
													<div className="flex items-center gap-1.5 sm:gap-2">
														<div className="flex h-6 w-6 sm:h-7 sm:w-7 shrink-0 items-center justify-center rounded-control bg-surface-container text-primary">
															<ItemIcon className="h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
														</div>
														<h4 className="text-xs sm:text-sm font-bold text-on-surface truncate">
															{tNav(navKeys.tab(item.tabId) as never)}
														</h4>
													</div>

													<p className="text-[11px] sm:text-xs text-on-surface-variant leading-relaxed line-clamp-3 sm:line-clamp-none">
														<InlineText text={item.description} />
													</p>
												</div>

												<div className="mt-3 sm:mt-4 pt-2 sm:pt-3 border-t border-outline-variant/30 flex justify-end text-[11px] sm:text-xs">
													<PageLink to={`/kit/input/${item.tabId}`}>
														<span className="inline-flex items-center gap-1">
															{t("overview.open")}
															<ArrowRight
																className="h-3 w-3 sm:h-3.5 sm:w-3.5"
																aria-hidden="true"
															/>
														</span>
													</PageLink>
												</div>
											</Card>
										</li>
									);
								})}
							</ul>
						</section>
					);
				})}
			</div>
		</div>
	);
}
