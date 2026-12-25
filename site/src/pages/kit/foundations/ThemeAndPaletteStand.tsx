import { useTranslation } from "@verstat/i18n";
import { ColorPicker, ThemeToggle, useTheme } from "@verstat/ui";
import { useSyncExternalStore } from "react";
import { ArticleLinks } from "../../../article/ArticleLinks";
import { InlineText } from "../../../article/InlineText";
import { ProseList } from "../../../article/ProseList";
import { ExampleValue } from "../../../showcase/ExampleValue";
import { ShowcasePanel } from "../../../showcase/ShowcasePanel";
import { StandHeader } from "../../../showcase/StandHeader";
import { StandNotes } from "../../../showcase/StandNotes";
import { ROLE_VARIABLES, variableOf } from "./palette/roles";
import { ThemePane } from "./palette/ThemePane";
import {
	type RoleValues,
	THEMES,
	type ThemeId,
	useThemeValues,
	valueIn,
} from "./palette/theme-values";
import { useBrand } from "./palette/use-brand";
import { DocumentLink } from "./shared/DocumentLink";

// The CSS of a product, as the documents of the kit write it: code, one for both languages.
const PRODUCT_CSS = `@import "tailwindcss";
@import "@verstat/ui/globals.css";
@import "@fontsource-variable/inter";

/* The color of the product, from which the roles of both themes come, and its font. */
:root {
  --md-brand: #8a5100;
  --font-sans: "Inter Variable", system-ui, sans-serif;
}

/* A role set by hand has its value for the dark theme too, on the kit's own selector of it. */
:root {
  --md-tertiary: #705575;
  --md-on-tertiary: #ffffff;
}
html.dark,
.dark {
  --md-tertiary: #ddbce0;
  --md-on-tertiary: #3f2844;
}`;

/**
 * Colors to try, of no product: of every part of the circle of hues, a bright and a dark one, and
 * two hard ones, a yellow too light for a white text and a grey without a hue.
 */
const BRANDS = [
	"#2457d6",
	"#0b7a5c",
	"#c2410c",
	"#b4235a",
	"#6d3fd1",
	"#0e7490",
	"#1f2a44",
	"#facc15",
	"#5b5b5b",
];

/** A role painting a part of the sample, and the role of the text on it. */
interface Pairing {
	background: string;
	text: string;
}

const ACCENTS: readonly Pairing[] = [
	{ background: "primary", text: "on-primary" },
	{ background: "secondary-container", text: "on-secondary-container" },
	{ background: "tertiary-container", text: "on-tertiary-container" },
];

const STATUSES: readonly Pairing[] = [
	{ background: "error-container", text: "on-error-container" },
	{ background: "warning-container", text: "on-warning-container" },
	{ background: "success-container", text: "on-success-container" },
	{ background: "info-container", text: "on-info-container" },
];

/** A chip of the sample in a role, labelled with its name. */
function Chip({ pairing, values }: { pairing: Pairing; values: RoleValues }): React.ReactElement {
	return (
		<span
			className="rounded-pill px-3 py-1 font-mono text-xs font-semibold"
			style={{
				backgroundColor: valueIn(values, variableOf(pairing.background)),
				color: valueIn(values, variableOf(pairing.text)),
			}}
		>
			{pairing.background}
		</span>
	);
}

/**
 * A screen drawn with the main roles of one theme: a card on the surface, its texts, a border of a
 * field, the accents and the statuses. Each part is labelled with the role that paints it, a name
 * from code, so the sample needs no words.
 */
function PaletteSample({ values }: { values: RoleValues }): React.ReactElement {
	const color = (role: string): string | undefined => valueIn(values, variableOf(role));

	return (
		<div
			className="space-y-3 rounded-container border p-3"
			style={{
				backgroundColor: color("surface"),
				borderColor: color("outline-variant"),
			}}
		>
			<p className="font-mono text-sm font-semibold">on-surface</p>
			<p className="font-mono text-xs" style={{ color: color("on-surface-variant") }}>
				on-surface-variant
			</p>
			<p
				className="rounded-control border px-3 py-2 font-mono text-xs"
				style={{ borderColor: color("outline"), color: color("on-surface-variant") }}
			>
				outline
			</p>
			<div className="flex flex-wrap gap-2">
				{ACCENTS.map((pairing) => (
					<Chip key={pairing.background} pairing={pairing} values={values} />
				))}
			</div>
			<div className="flex flex-wrap gap-2">
				{STATUSES.map((pairing) => (
					<Chip key={pairing.background} pairing={pairing} values={values} />
				))}
			</div>
		</div>
	);
}

/** Calls back whenever the classes of `<html>` change. */
function subscribeToRootClasses(onChange: () => void): () => void {
	const observer = new MutationObserver(onChange);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
	return () => observer.disconnect();
}

function rootIsDark(): boolean {
	return document.documentElement.classList.contains("dark");
}

/** Whether `<html>` has the class `dark` now: what `ThemeProvider` sets, read from the document itself. */
function useDocumentDark(): boolean {
	return useSyncExternalStore(subscribeToRootClasses, rootIsDark, () => false);
}

export default function ThemeAndPaletteStand(): React.ReactElement {
	const { t } = useTranslation("kitFoundations");
	const [brand, setBrand] = useBrand();
	const values = useThemeValues(ROLE_VARIABLES, brand);
	const { theme } = useTheme();
	const documentDark = useDocumentDark();

	// The names of the themes are those of the stand of the colors: one text, one key.
	const themeLabels: Record<ThemeId, string> = {
		light: t("colors.theme.light"),
		dark: t("colors.theme.dark"),
	};

	return (
		<div className="space-y-8">
			<div>
				<StandHeader
					title={t("themeAndPalette.title")}
					lead={<InlineText text={t("themeAndPalette.lead")} />}
				/>
				<DocumentLink document="ui.md#the-color-and-the-font-of-a-product" />
			</div>

			<ShowcasePanel
				title={t("themeAndPalette.brand.title")}
				lead={t("themeAndPalette.brand.lead")}
				className="space-y-4"
			>
				<ColorPicker
					label={t("themeAndPalette.brand.choose")}
					placeholder={t("themeAndPalette.brand.reset")}
					palette={BRANDS}
					value={brand}
					onChange={setBrand}
					clearable
					fullWidth={false}
				/>
				<p className="text-body text-on-surface-variant">{t("themeAndPalette.brand.note")}</p>
			</ShowcasePanel>

			<ShowcasePanel
				title={t("themeAndPalette.sample.title")}
				lead={t("themeAndPalette.sample.lead")}
				className="grid grid-cols-1 gap-4 sm:grid-cols-2"
			>
				{THEMES.map((item) => (
					<ThemePane key={item} label={themeLabels[item]} values={values[item]}>
						<PaletteSample values={values[item]} />
					</ThemePane>
				))}
			</ShowcasePanel>

			<StandNotes
				title={t("themeAndPalette.css.title")}
				lead={t("themeAndPalette.css.lead")}
				notes={[
					t("themeAndPalette.css.order"),
					t("themeAndPalette.css.light"),
					t("themeAndPalette.css.dark"),
					t("themeAndPalette.css.font"),
				]}
				code={PRODUCT_CSS}
			/>

			<ShowcasePanel
				title={t("themeAndPalette.dark.title")}
				lead={t("themeAndPalette.dark.lead")}
				className="space-y-4"
			>
				<div className="flex flex-wrap items-center gap-3">
					<ThemeToggle variant="full" />
					<ExampleValue name="useTheme().theme" value={theme} />
					<ExampleValue
						name={'document.documentElement.classList.contains("dark")'}
						value={documentDark}
					/>
				</div>
				<ProseList
					items={[
						t("themeAndPalette.dark.provider"),
						t("themeAndPalette.dark.toggle"),
						t("themeAndPalette.dark.variant"),
					]}
				/>
			</ShowcasePanel>

			<ShowcasePanel title={t("themeAndPalette.links.title")}>
				<ArticleLinks
					links={[
						{ to: "/kit/foundations/colors", label: t("themeAndPalette.links.colors") },
						{
							to: "/kit/foundations/shape-and-type",
							label: t("themeAndPalette.links.shapeAndType"),
						},
						{ to: "/kit/overlays/theme-toggle", label: t("themeAndPalette.links.toggle") },
					]}
				/>
			</ShowcasePanel>
		</div>
	);
}
