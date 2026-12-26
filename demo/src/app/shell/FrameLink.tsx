import { useTranslation } from "@verstat/i18n";
import { useTheme } from "@verstat/ui";
import { useEffect, useRef } from "react";
import { type FrameState, onSet, report } from "../bridge";
import { useRecordsState } from "../data/records";
import { useHash } from "../route";

/** The color of a product: the kit derives the palette of both themes from it. */
function applyBrand(color: string | null): void {
	const root = document.documentElement;
	if (color) root.style.setProperty("--md-brand", color);
	else root.style.removeProperty("--md-brand");
}

/**
 * Keeps this application and the page around it alike: takes the theme, the language, the color, the
 * screen and what the records are like from the page, and tells it what a person has changed here.
 * Without a frame it is silent.
 */
export function FrameLink(): null {
	const { theme, setTheme } = useTheme();
	const { i18n } = useTranslation();
	const hash = useHash();
	const { mode: data, setMode } = useRecordsState();
	const language = i18n.resolvedLanguage ?? i18n.language;
	// What the frame has said last: only a difference from it is news.
	const known = useRef<Partial<FrameState>>({});
	const shown = useRef(theme);
	shown.current = theme;

	useEffect(() => {
		const off = onSet((state) => {
			known.current = state;
			// Only a difference is set: the kit keeps what is set as the choice of the person.
			if (state.theme !== shown.current) setTheme(state.theme);
			applyBrand(state.brand);
			setMode(state.data);
			if (state.language !== i18n.resolvedLanguage) void i18n.changeLanguage(state.language);
			if (state.hash !== window.location.hash) window.location.hash = state.hash;
		});
		report({ ready: true, state: {} });
		return off;
	}, [setTheme, i18n, setMode]);

	useEffect(() => {
		const news: Partial<FrameState> = {};
		if (known.current.theme && known.current.theme !== theme) news.theme = theme;
		if (known.current.language && known.current.language !== language) news.language = language;
		if (known.current.hash && known.current.hash !== hash) news.hash = hash;
		if (known.current.data && known.current.data !== data) news.data = data;
		if (Object.keys(news).length === 0) return;
		known.current = { ...known.current, ...news };
		report({ state: news });
	}, [theme, language, hash, data]);

	return null;
}
