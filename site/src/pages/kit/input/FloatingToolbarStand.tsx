import { useTranslation } from "@verstat/i18n";
import {
	BottomSheet,
	Button,
	FloatingToolbar,
	pressable,
	type ToolbarIconAction,
	useLayoutMode,
} from "@verstat/ui";
import {
	ArrowLeft,
	ArrowUpDown,
	CheckCheck,
	ChevronLeft,
	ChevronRight,
	Copy,
	Download,
	Layers,
	Plus,
	SlidersHorizontal,
	Tag,
	Trash2,
	X,
} from "@verstat/ui/icons";
import type { TFunction } from "i18next";
import { useMemo, useState } from "react";
import { ComponentShowcase, type ShowcaseControl } from "../../../showcase/ComponentShowcase";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";

/** An author, by an identifier: the sheet picks the books by it, and the name depends on the language. */
type AuthorId =
	| "lys"
	| "zoria"
	| "moor"
	| "hai"
	| "ternova"
	| "kalyna"
	| "dub"
	| "mlyn"
	| "brid"
	| "vitrova"
	| "sosna"
	| "hrim";

interface Book {
	id: string;
	title: string;
	authorId: AuthorId;
	author: string;
	year: number;
	copies: number;
}

/**
 * An invented library, its books and authors included: the domain is foreign on purpose. A
 * function, not a constant: the titles and the names of the authors depend on the language.
 */
function buildBooks(t: TFunction<"kitInput">): Book[] {
	const authors: Record<AuthorId, string> = {
		lys: t("floatingToolbar.authors.lys"),
		zoria: t("floatingToolbar.authors.zoria"),
		moor: t("floatingToolbar.authors.moor"),
		hai: t("floatingToolbar.authors.hai"),
		ternova: t("floatingToolbar.authors.ternova"),
		kalyna: t("floatingToolbar.authors.kalyna"),
		dub: t("floatingToolbar.authors.dub"),
		mlyn: t("floatingToolbar.authors.mlyn"),
		brid: t("floatingToolbar.authors.brid"),
		vitrova: t("floatingToolbar.authors.vitrova"),
		sosna: t("floatingToolbar.authors.sosna"),
		hrim: t("floatingToolbar.authors.hrim"),
	};

	const book = (
		id: string,
		title: string,
		authorId: AuthorId,
		year: number,
		copies: number,
	): Book => ({ id, title, authorId, author: authors[authorId], year, copies });

	return [
		book("b-1", t("floatingToolbar.books.houseByTheRiver"), "lys", 1958, 2),
		book("b-2", t("floatingToolbar.books.signalsFromOrion"), "zoria", 1961, 3),
		book("b-3", t("floatingToolbar.books.clockworkMoon"), "zoria", 1965, 1),
		book("b-4", t("floatingToolbar.books.islandOfWinds"), "moor", 1968, 4),
		book("b-5", t("floatingToolbar.books.winterGate"), "moor", 1969, 0),
		book("b-6", t("floatingToolbar.books.paperBirds"), "lys", 1936, 1),
		book("b-7", t("floatingToolbar.books.collectedStories"), "lys", 1971, 2),
		book("b-8", t("floatingToolbar.books.mountainSpring"), "hai", 1911, 5),
		book("b-9", t("floatingToolbar.books.andante"), "hai", 1908, 2),
		book("b-10", t("floatingToolbar.books.songOfTheReeds"), "ternova", 1911, 3),
		book("b-11", t("floatingToolbar.books.neighbours"), "kalyna", 1879, 4),
		book("b-12", t("floatingToolbar.books.mountainPass"), "dub", 1883, 2),
		book("b-13", t("floatingToolbar.books.tramLine"), "mlyn", 1928, 1),
		book("b-14", t("floatingToolbar.books.northernRoad"), "brid", 1944, 3),
		book("b-15", t("floatingToolbar.books.balladOfTheFerry"), "vitrova", 1979, 2),
		book("b-16", t("floatingToolbar.books.honeyYear"), "sosna", 2004, 1),
		book("b-17", t("floatingToolbar.books.station"), "hrim", 2010, 2),
		book("b-18", t("floatingToolbar.books.longWinter"), "hrim", 2017, 0),
	];
}

const noop = (): void => {};

/** Until there has been an action, the line of the last action shows a dash. */
const NO_ACTION = "—";

export default function FloatingToolbarStand(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [pageToolbar, setPageToolbar] = useState(false);

	const controls = useMemo<ShowcaseControl[]>(
		() => [
			{
				name: "leading",
				type: "switch",
				label: t("floatingToolbar.controls.leading"),
				defaultValue: false,
			},
			{
				name: "status",
				type: "input",
				label: t("floatingToolbar.controls.status"),
				defaultValue: "",
			},
			{
				name: "search",
				type: "switch",
				label: t("floatingToolbar.controls.search"),
				defaultValue: true,
			},
			{
				name: "actions",
				type: "select",
				label: t("floatingToolbar.controls.actions"),
				options: ["0", "1", "2", "3"],
				defaultValue: "2",
			},
			{
				name: "badge",
				type: "number",
				label: t("floatingToolbar.controls.badge"),
				defaultValue: 2,
			},
			{
				name: "firstDisabled",
				type: "switch",
				label: t("floatingToolbar.controls.firstDisabled"),
				defaultValue: false,
			},
			{
				name: "hidden",
				type: "select",
				label: t("floatingToolbar.controls.hidden"),
				options: ["0", "1", "2"],
				defaultValue: "2",
			},
			{
				name: "primary",
				type: "switch",
				label: t("floatingToolbar.controls.primary"),
				defaultValue: true,
			},
			{
				name: "primaryIconOnly",
				type: "switch",
				label: t("floatingToolbar.controls.primaryIconOnly"),
				defaultValue: false,
			},
		],
		[t],
	);

	return (
		<div className="space-y-8">
			<StandHeader
				title="FloatingToolbar"
				lead={t("floatingToolbar.lead")}
				component="floating-toolbar"
			/>

			<ComponentShowcase
				title="FloatingToolbar"
				description={t("floatingToolbar.description")}
				controls={controls}
				renderPreview={(props) => <ShowcasePreview {...props} />}
			/>

			<ShowcasePanel title={t("floatingToolbar.list.title")} lead={t("floatingToolbar.list.lead")}>
				<ListDemo />
			</ShowcasePanel>

			<ShowcasePanel
				title={t("floatingToolbar.passport.title")}
				lead={t("floatingToolbar.passport.lead")}
			>
				<PassportDemo />
			</ShowcasePanel>

			<ShowcasePanel title={t("floatingToolbar.card.title")} lead={t("floatingToolbar.card.lead")}>
				<CardDemo />
			</ShowcasePanel>

			<ShowcasePanel
				title={t("floatingToolbar.sheet.title")}
				lead={t("floatingToolbar.sheet.lead")}
			>
				<SheetDemo />
			</ShowcasePanel>

			<ShowcasePanel title={t("floatingToolbar.page.title")} lead={t("floatingToolbar.page.lead")}>
				<Button variant="tonal" onClick={() => setPageToolbar((value) => !value)}>
					{pageToolbar ? t("floatingToolbar.page.hide") : t("floatingToolbar.page.show")}
				</Button>
			</ShowcasePanel>

			{/* The last child of a long page, the very case of a screen with a list: a check that the
			    toolbar holds above the navigation of the shell. */}
			{pageToolbar && (
				<FloatingToolbar
					label={t("floatingToolbar.page.label")}
					actions={[
						{ icon: SlidersHorizontal, label: t("floatingToolbar.actions.filters"), onClick: noop },
					]}
					primaryAction={{ icon: Plus, label: t("floatingToolbar.actions.book"), onClick: noop }}
				/>
			)}
		</div>
	);
}

/** The preview of the showcase: the text of the search lives here, as the toolbar doesn't keep it. */
function ShowcasePreview(props: Record<string, unknown>): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const books = useMemo(() => buildBooks(t), [t]);
	const [query, setQuery] = useState("");

	const showcaseActions: ToolbarIconAction[] = [
		{ icon: SlidersHorizontal, label: t("floatingToolbar.actions.filters"), onClick: noop },
		{ icon: ArrowUpDown, label: t("floatingToolbar.actions.sorting"), onClick: noop },
		{ icon: Layers, label: t("floatingToolbar.actions.grouping"), onClick: noop },
	];
	const count = Number(props.actions);
	const actions = showcaseActions.slice(0, count).map((action, index) =>
		index === 0
			? {
					...action,
					badge: Number(props.badge) || undefined,
					disabled: Boolean(props.firstDisabled) && t("floatingToolbar.reason"),
				}
			: action,
	);
	const hidden = [
		{ icon: Download, label: t("floatingToolbar.actions.exportList"), onClick: noop },
		{ icon: Trash2, label: t("floatingToolbar.actions.writeOff"), onClick: noop },
	].slice(0, Number(props.hidden));

	return (
		<div className="h-64 w-full overflow-y-auto rounded-container border border-outline-variant bg-surface-container-low">
			<div className="space-y-2 p-4">
				{books.slice(0, 8).map((book) => (
					<div key={book.id} className="text-sm text-on-surface">
						{book.title} <span className="text-on-surface-variant">· {book.author}</span>
					</div>
				))}
			</div>
			<FloatingToolbar
				leadingAction={
					props.leading
						? { icon: ArrowLeft, label: t("floatingToolbar.actions.toList"), onClick: noop }
						: undefined
				}
				status={String(props.status ?? "") || undefined}
				onSearch={props.search ? setQuery : undefined}
				searchValue={query}
				actions={actions}
				hiddenActions={hidden}
				primaryAction={
					props.primary
						? props.primaryIconOnly
							? {
									icon: Plus,
									label: t("floatingToolbar.actions.book"),
									onClick: noop,
									iconOnly: true,
								}
							: { icon: Plus, label: t("floatingToolbar.actions.book"), onClick: noop }
						: undefined
				}
			/>
		</div>
	);
}

/** The list itself decides which set of props the toolbar gets: the ordinary one, or that of a multiple selection. */
function ListDemo(): React.ReactElement {
	const { t, i18n } = useTranslation("kitInput");
	const books = useMemo(() => buildBooks(t), [t]);
	const [query, setQuery] = useState("");
	const [onlyAvailable, setOnlyAvailable] = useState(false);
	const [byYear, setByYear] = useState(false);
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [log, setLog] = useState(NO_ACTION);
	const isMobile = useLayoutMode() === "mobile";

	// By the title, the language of the interface sorts: each has its own alphabet.
	const q = query.trim().toLowerCase();
	const visible = books
		.filter(
			(book) =>
				(!onlyAvailable || book.copies > 0) &&
				(!q || `${book.title} ${book.author}`.toLowerCase().includes(q)),
		)
		.sort((a, b) =>
			byYear ? a.year - b.year : a.title.localeCompare(b.title, i18n.resolvedLanguage),
		);

	function toggle(id: string): void {
		setSelected((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}

	// The width is the caller's: the toolbar neither shrinks nor wraps anything. On a phone "Select
	// all" doesn't fit next to "N selected", so the list moves it into ⋯.
	const selectAll =
		selected.size < visible.length
			? [
					{
						icon: CheckCheck,
						label: t("floatingToolbar.list.selectAll", { total: visible.length }),
						onClick: () => setSelected(new Set(visible.map((book) => book.id))),
					},
				]
			: [];

	// The container is a column, and the toolbar gets `mt-auto`: in a short list it is pressed to
	// the bottom rather than standing right under the last row. The caller decides it, not the
	// toolbar.
	const toolbar =
		selected.size > 0 ? (
			<FloatingToolbar
				className="mt-auto"
				leadingAction={{
					icon: X,
					label: t("floatingToolbar.actions.clearSelection"),
					onClick: () => setSelected(new Set()),
				}}
				status={t("floatingToolbar.list.selected", { total: selected.size })}
				actions={isMobile ? [] : selectAll}
				hiddenActions={[
					...(isMobile ? selectAll : []),
					{
						icon: Download,
						label: t("floatingToolbar.actions.export"),
						onClick: () => setLog(t("floatingToolbar.log.exported", { total: selected.size })),
					},
					{
						icon: Tag,
						label: t("floatingToolbar.actions.addTag"),
						onClick: () => setLog(t("floatingToolbar.log.addTag")),
					},
				]}
				primaryAction={{
					label: t("floatingToolbar.actions.lend"),
					onClick: () => {
						setLog(t("floatingToolbar.log.lent", { subject: selected.size }));
						setSelected(new Set());
					},
				}}
			/>
		) : (
			<FloatingToolbar
				className="mt-auto"
				onSearch={setQuery}
				searchValue={query}
				actions={[
					{
						icon: SlidersHorizontal,
						label: t("floatingToolbar.actions.onlyAvailable"),
						onClick: () => setOnlyAvailable((value) => !value),
						badge: onlyAvailable ? 1 : undefined,
					},
					{
						icon: ArrowUpDown,
						label: byYear
							? t("floatingToolbar.actions.sortByYear")
							: t("floatingToolbar.actions.sortByTitle"),
						onClick: () => setByYear((value) => !value),
					},
				]}
				hiddenActions={[
					{
						icon: Download,
						label: t("floatingToolbar.actions.exportList"),
						onClick: () => setLog(t("floatingToolbar.log.exported", { total: visible.length })),
					},
				]}
				primaryAction={{
					icon: Plus,
					label: t("floatingToolbar.actions.book"),
					onClick: () => setLog(t("floatingToolbar.log.newBook")),
				}}
			/>
		);

	return (
		<div className="space-y-3">
			<div className="mx-auto flex h-[28rem] max-w-sm flex-col overflow-y-auto rounded-container border border-outline-variant bg-surface">
				{visible.length === 0 && (
					<p className="p-6 text-center text-sm text-on-surface-variant">
						{t("floatingToolbar.list.empty")}
					</p>
				)}
				{visible.map((book) => (
					<label
						key={book.id}
						{...pressable("item")}
						className="flex cursor-pointer items-center gap-3 border-b border-outline-variant px-4 py-2.5"
					>
						<input
							type="checkbox"
							className="size-4 accent-primary"
							checked={selected.has(book.id)}
							onChange={() => toggle(book.id)}
						/>
						<span className="min-w-0 flex-1">
							<span className="block truncate text-sm font-semibold text-on-surface">
								{book.title}
							</span>
							<span className="block truncate text-xs text-on-surface-variant">
								{book.author} · {book.year}
							</span>
						</span>
						<span className="text-xs tabular-nums text-on-surface-variant">
							{book.copies || t("floatingToolbar.none")}
						</span>
					</label>
				))}
				{toolbar}
			</div>
			<p className="text-center text-xs text-on-surface-variant">
				{t("floatingToolbar.log.label", { action: log })}
			</p>
		</div>
	);
}

function PassportDemo(): React.ReactElement | null {
	const { t } = useTranslation("kitInput");
	const books = useMemo(() => buildBooks(t), [t]);
	const [index, setIndex] = useState(4);
	const [log, setLog] = useState(NO_ACTION);
	const isMobile = useLayoutMode() === "mobile";
	const book = books[index];

	// The arrows keep the position inside the list, so there is always a book here.
	if (!book) return null;

	// "Back", the position, two arrows, ⋯ and the primary action take about 330 px: they don't fit
	// on a phone, so the passport moves the arrows into ⋯. It decides, not the toolbar.
	const arrows: ToolbarIconAction[] = [
		{
			icon: ChevronLeft,
			label: t("floatingToolbar.actions.previousBook"),
			onClick: () => setIndex((i) => i - 1),
			disabled: index === 0,
		},
		{
			icon: ChevronRight,
			label: t("floatingToolbar.actions.nextBook"),
			onClick: () => setIndex((i) => i + 1),
			disabled: index === books.length - 1,
		},
	];

	return (
		<div className="space-y-3">
			<div className="mx-auto max-w-sm rounded-container border border-outline-variant bg-surface">
				<div className="space-y-3 p-5">
					<div>
						<h3 className="text-lg font-semibold text-on-surface">{book.title}</h3>
						<p className="text-sm text-on-surface-variant">{book.author}</p>
					</div>
					<dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
						<dt className="text-on-surface-variant">{t("floatingToolbar.passport.year")}</dt>
						<dd className="tabular-nums text-on-surface">{book.year}</dd>
						<dt className="text-on-surface-variant">{t("floatingToolbar.passport.onShelf")}</dt>
						<dd className="tabular-nums text-on-surface">
							{book.copies || t("floatingToolbar.none")}
						</dd>
					</dl>
				</div>
				<FloatingToolbar
					leadingAction={{
						icon: ArrowLeft,
						label: t("floatingToolbar.actions.toList"),
						onClick: () => setLog(t("floatingToolbar.log.back")),
					}}
					status={t("floatingToolbar.passport.position", {
						current: index + 1,
						total: books.length,
					})}
					actions={isMobile ? [] : arrows}
					hiddenActions={[
						...(isMobile ? arrows : []),
						{
							icon: Copy,
							label: t("floatingToolbar.actions.duplicate"),
							onClick: () => setLog(t("floatingToolbar.log.duplicate")),
						},
						{
							icon: Trash2,
							label: t("floatingToolbar.actions.writeOff"),
							onClick: () => setLog(t("floatingToolbar.log.writeOff")),
						},
					]}
					primaryAction={{
						label: t("floatingToolbar.actions.lend"),
						onClick: () => setLog(t("floatingToolbar.log.lent", { subject: book.title })),
					}}
				/>
			</div>
			<p className="text-center text-xs text-on-surface-variant">
				{t("floatingToolbar.log.label", { action: log })}
			</p>
		</div>
	);
}

function CardDemo(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const [log, setLog] = useState(NO_ACTION);

	return (
		<div className="space-y-3">
			<div className="mx-auto max-w-sm rounded-container border border-outline-variant bg-surface">
				<p className="p-5 text-sm text-on-surface">{t("floatingToolbar.card.text")}</p>
				<FloatingToolbar
					actions={[
						{
							icon: Download,
							label: t("floatingToolbar.actions.export"),
							onClick: () => setLog(t("floatingToolbar.log.export")),
						},
					]}
					primaryAction={{
						icon: Plus,
						label: t("floatingToolbar.actions.lendBook"),
						onClick: () => setLog(t("floatingToolbar.log.lend")),
					}}
				/>
			</div>
			<p className="text-center text-xs text-on-surface-variant">
				{t("floatingToolbar.log.label", { action: log })}
			</p>
		</div>
	);
}

function SheetDemo(): React.ReactElement {
	const { t } = useTranslation("kitInput");
	const books = useMemo(() => buildBooks(t), [t]);
	const [open, setOpen] = useState(false);
	const [log, setLog] = useState(NO_ACTION);

	return (
		<div className="space-y-3">
			<Button variant="tonal" onClick={() => setOpen(true)}>
				{t("floatingToolbar.sheet.open")}
			</Button>
			<p className="text-xs text-on-surface-variant">
				{t("floatingToolbar.log.label", { action: log })}
			</p>
			<BottomSheet
				open={open}
				onClose={() => setOpen(false)}
				title={t("floatingToolbar.sheet.heading")}
			>
				<div>
					{books
						.filter((book) => book.authorId === "zoria")
						.map((book) => (
							<p
								key={book.id}
								className="border-b border-outline-variant py-3 text-sm text-on-surface"
							>
								{book.title} · {book.year}
							</p>
						))}
					<div className="h-40" />
					<FloatingToolbar
						actions={[
							{
								icon: Download,
								label: t("floatingToolbar.actions.export"),
								onClick: () => setLog(t("floatingToolbar.log.export")),
							},
						]}
						hiddenActions={[
							{
								icon: Copy,
								label: t("floatingToolbar.actions.duplicate"),
								onClick: () => setLog(t("floatingToolbar.log.duplicate")),
							},
							{
								icon: Trash2,
								label: t("floatingToolbar.actions.writeOff"),
								onClick: () => setLog(t("floatingToolbar.log.writeOff")),
							},
						]}
						primaryAction={{
							label: t("floatingToolbar.actions.lend"),
							onClick: () => setLog(t("floatingToolbar.log.lend")),
						}}
					/>
				</div>
			</BottomSheet>
		</div>
	);
}
